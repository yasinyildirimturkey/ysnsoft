# =====================================================================
# YSNSOFT — SUNUCUDA UYGULA (Plesk / IIS ysnsoft.com)
#
# Once HAZIRLIK (site acikken): paketi yan klasore ac -> ayarlari birlestir -> gerekiyorsa npm ci -> ilk yedek.
# Sonra DEGISIM (site kapali, birkac saniye): havuzu durdur -> veri yedegi -> klasorleri yer degistir -> baslat -> dogrula.
# Hazirlikta hata olursa canli siteye hic dokunulmaz; degisimde hata olursa onceki surum geri yuklenir. Her ikisinde de cikis kodu 1.
# Yedekler bu betigin yanindaki "sunucu-yedek" klasorune yazilir (web kokunun disinda).
# =====================================================================
param(
  [string] $WwwKlasoru = 'C:\Inetpub\vhosts\ysnsoft.com\httpdocs',
  [string] $ZipDosyasi = (Join-Path $PSScriptRoot 'ysnsoft-next.zip'),
  # Bos birakilirsa site klasorunden bulunur
  [string] $HavuzAdi = '',
  # Havuz durdurulamiyorsa yine de devam et (veri yedegi tutarsiz olabilir)
  [switch] $HavuzsuzDevam,
  # Eski .next_yedek_* / node_modules_yedek_* klasorlerinden son 2'si disindakileri siler (verilmezse hicbiri silinmez)
  [switch] $EskiSurumleriSil,
  [string] $SaglikAdresi = 'https://ysnsoft.com/api/health'
)

$ErrorActionPreference = 'Stop'
Write-Host "`n=== YSNSOFT Canlıya Alım Başlatılıyor ===" -ForegroundColor Cyan

if (-not (Test-Path $ZipDosyasi)) {
  Write-Host "*** HATA: $ZipDosyasi bulunamadı! ***" -ForegroundColor Red
  exit 1
}
if (-not (Test-Path $WwwKlasoru)) { New-Item -ItemType Directory -Path $WwwKlasoru -Force | Out-Null }
$WwwKlasoru = (Resolve-Path $WwwKlasoru).Path.TrimEnd('\')

$damga = Get-Date -Format 'yyyyMMdd_HHmmss'
$Yedek = Join-Path $PSScriptRoot "sunucu-yedek\$damga"
$EnvDosyasi = Join-Path $WwwKlasoru '.env.production'
$KokDosyalar = 'package.json', 'package-lock.json', 'next.config.ts', 'start.js', 'web.config', '.env.production'
$NextYedek = Join-Path $WwwKlasoru ".next_yedek_$damga"
$ModulYedek = Join-Path $WwwKlasoru "node_modules_yedek_$damga"
# Ayni diskte ve site klasorunun icinde: tasima aninda olur, dosyalar sitenin izinlerini devralir
$Hazir = Join-Path $WwwKlasoru ".hazirlik_$damga"
$HavuzDurduruldu = $false
$DegisimBasladi = $false
$KodKlasorleri = 'public', 'scripts', 'tools\webscout'

function Read-EnvAnahtarlari([string] $yol) {
  $sonuc = [ordered]@{}
  if (Test-Path $yol) {
    foreach ($satir in [System.IO.File]::ReadAllLines($yol)) {
      # -cmatch: Turkce Windows'ta buyuk-kucuk harf duyarsiz eslesme "I" iceren adlari kaciriyor
      if ($satir -cmatch '^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=') { $sonuc[$Matches[1]] = $satir }
    }
  }
  return $sonuc
}

function Find-Havuz {
  Import-Module WebAdministration -ErrorAction Stop
  $siteler = @(Get-ChildItem IIS:\Sites | Where-Object { [Environment]::ExpandEnvironmentVariables($_.physicalPath).TrimEnd('\') -ieq $WwwKlasoru })
  if ($siteler.Count -ne 1) { return $null }
  $ad = $siteler[0].applicationPool
  # Baska siteler de ayni havuzu kullaniyorsa durdurulmaz
  $ortak = @(Get-ChildItem IIS:\Sites | Where-Object { $_.applicationPool -eq $ad })
  if ($ortak.Count -gt 1) { Write-Host "  [UYARI] '$ad' havuzunu $($ortak.Count) site kullanıyor; durdurulmadı." -ForegroundColor Yellow; return $null }
  return $ad
}

function Invoke-Kopya([string] $kaynak, [string] $hedef, [string[]] $ek = @()) {
  robocopy $kaynak $hedef /E /R:2 /W:2 /NFL /NDL /NJH /NJS /NP @ek | Out-Null
  if ($LASTEXITCODE -ge 8) { throw "$kaynak kopyalanamadı (robocopy $LASTEXITCODE)" }
}

function Stop-Uygulama {
  if (-not $script:HavuzAdi) { return }
  if ((Get-WebAppPoolState -Name $script:HavuzAdi).Value -ne 'Stopped') {
    Stop-WebAppPool -Name $script:HavuzAdi
    $script:HavuzDurduruldu = $true
    for ($i = 0; $i -lt 60 -and (Get-WebAppPoolState -Name $script:HavuzAdi).Value -ne 'Stopped'; $i++) { Start-Sleep -Milliseconds 500 }
    if ((Get-WebAppPoolState -Name $script:HavuzAdi).Value -ne 'Stopped') { throw 'havuz 30 sn içinde durmadı' }
    Start-Sleep -Seconds 1
  }
}

function Start-Uygulama {
  if ($script:HavuzDurduruldu) {
    # Havuzu bu arada baska bir sey baslatmis olabilir (23.12.2026 yayininda oldu)
    if ((Get-WebAppPoolState -Name $script:HavuzAdi).Value -ne 'Started') { Start-WebAppPool -Name $script:HavuzAdi }
    $script:HavuzDurduruldu = $false
  }
  # iisnode watchedFiles=web.config. "Stop-Process -Name node" KULLANILMAZ: sunucudaki diger siteleri de durdurur.
  $wc = Join-Path $WwwKlasoru 'web.config'
  if (Test-Path $wc) { (Get-Item $wc).LastWriteTime = Get-Date }
}

function Restore-OncekiSurum {
  Write-Host '  Önceki sürüm geri yükleniyor...' -ForegroundColor Yellow
  if (Test-Path $NextYedek) {
    if (Test-Path "$WwwKlasoru\.next") { Remove-Item "$WwwKlasoru\.next" -Recurse -Force }
    Rename-Item $NextYedek '.next'
  }
  if (Test-Path $ModulYedek) {
    if (Test-Path "$WwwKlasoru\node_modules") { Remove-Item "$WwwKlasoru\node_modules" -Recurse -Force }
    Rename-Item $ModulYedek 'node_modules'
  }
  foreach ($d in $KokDosyalar) { if (Test-Path "$Yedek\$d") { Copy-Item "$Yedek\$d" "$WwwKlasoru\$d" -Force } }
  foreach ($k in $KodKlasorleri) { if (Test-Path "$Yedek\$k") { Invoke-Kopya "$Yedek\$k" "$WwwKlasoru\$k" } }
}

try {
  # ---------- HAZIRLIK: site acik ----------
  if (-not $HavuzAdi) { try { $HavuzAdi = Find-Havuz } catch { Write-Host "  [BİLGİ] $($_.Exception.Message)" -ForegroundColor Gray } }
  if ($HavuzAdi) { Import-Module WebAdministration }
  elseif (-not $HavuzsuzDevam) { throw "Siteye ait ayrı bir uygulama havuzu bulunamadı. -HavuzAdi verin ya da siteyi Plesk'ten durdurup -HavuzsuzDevam ile çalıştırın." }
  else { Write-Host '  [UYARI] Havuz durdurulmadan devam edilecek.' -ForegroundColor Yellow }

  Write-Host '1. Paket hazırlanıyor (site açık)...' -ForegroundColor Yellow
  New-Item -ItemType Directory -Path $Hazir, $Yedek -Force | Out-Null
  Add-Type -AssemblyName System.IO.Compression.FileSystem
  [System.IO.Compression.ZipFile]::ExtractToDirectory($ZipDosyasi, $Hazir)
  if (-not (Test-Path "$Hazir\.next\BUILD_ID")) { throw 'pakette .next\BUILD_ID yok' }
  $YeniSurum = (Get-Content "$Hazir\.next\BUILD_ID" -TotalCount 1).Trim()

  # Sunucudaki ayar dosyasi HER anahtar icin gecerlidir; paket yalniz sunucuda hic olmayan anahtarlari ekler.
  $HazirEnv = Join-Path $Hazir '.env.production'
  if (Test-Path $EnvDosyasi) {
    $sunucu = Read-EnvAnahtarlari $EnvDosyasi
    $paket = Read-EnvAnahtarlari $HazirEnv
    $eklenen = @($paket.Keys | Where-Object { -not $sunucu.Contains($_) })
    $farkli = @($paket.Keys | Where-Object { $sunucu.Contains($_) -and $sunucu[$_] -cne $paket[$_] })
    $satirlar = New-Object System.Collections.Generic.List[string]
    $satirlar.AddRange([System.IO.File]::ReadAllLines($EnvDosyasi))
    foreach ($a in $eklenen) { $satirlar.Add($paket[$a]) }
    # BOM'suz UTF-8: Next.js ilk satirdaki anahtari BOM yuzunden kacirmasin
    [System.IO.File]::WriteAllLines($HazirEnv, $satirlar, (New-Object System.Text.UTF8Encoding($false)))
    Write-Host '  [OK] Sunucu ayarları korundu.' -ForegroundColor Green
    if ($eklenen.Count) { Write-Host ('  [BİLGİ] Paketten eklenen yeni anahtarlar: ' + ($eklenen -join ', ')) -ForegroundColor Yellow }
    if ($farkli.Count) { Write-Host ('  [BİLGİ] Değeri pakettekinden farklı, sunucudaki korundu: ' + ($farkli -join ', ')) -ForegroundColor Yellow }
  }
  if (-not (Read-EnvAnahtarlari $HazirEnv).Contains('POSTA_SIFRE_ANAHTARI')) {
    Write-Host '  [UYARI] POSTA_SIFRE_ANAHTARI tanımlı değil: posta hesabı kaydedilemez, kayıtlı parolalar açılamaz.' -ForegroundColor Yellow
  }

  # Bagimliliklar: package-lock.json degistiyse (ya da hangi surumle kuruldugu bilinmiyorsa) yan klasorde yeniden kurulur
  $Kilit = (Get-FileHash "$Hazir\package-lock.json" -Algorithm SHA256).Hash
  $Isaret = Join-Path $WwwKlasoru 'node_modules\.ysn-kilit'
  if ((Test-Path "$WwwKlasoru\node_modules\next") -and (Test-Path $Isaret) -and ((Get-Content $Isaret -TotalCount 1) -eq $Kilit)) {
    Write-Host '2. Bağımlılıklar güncel.' -ForegroundColor Green
  } else {
    Write-Host '2. Bağımlılıklar kuruluyor (npm ci, site açık)...' -ForegroundColor Yellow
    Push-Location $Hazir
    # npm uyarilari stderr'e yazar; cikti gunluge yonlendirilince PS 5.1 'Stop' altinda bunu hata sayip yayini keser
    $ErrorActionPreference = 'Continue'
    try {
      npm ci --omit=dev
      $npmKodu = $LASTEXITCODE
    } finally { $ErrorActionPreference = 'Stop'; Pop-Location }
    if ($npmKodu -ne 0) { throw "npm ci başarısız (kod $npmKodu)" }
    if (-not (Test-Path "$Hazir\node_modules\next")) { throw 'npm ci bitti ama node_modules\next yok' }
    Set-Content -Path "$Hazir\node_modules\.ysn-kilit" -Value $Kilit -Encoding ascii
    Write-Host '  [OK] Bağımlılıklar kuruldu.' -ForegroundColor Green
  }

  Write-Host "3. İlk yedek alınıyor (site açık): $Yedek" -ForegroundColor Yellow
  foreach ($d in $KokDosyalar) { if (Test-Path "$WwwKlasoru\$d") { Copy-Item "$WwwKlasoru\$d" "$Yedek\$d" } }
  foreach ($k in $KodKlasorleri) { if (Test-Path "$WwwKlasoru\$k") { Invoke-Kopya "$WwwKlasoru\$k" "$Yedek\$k" @('/XD', "$WwwKlasoru\tools\webscout\data") } }
  $VeriKlasorleri = 'data', 'tools\webscout\data'
  # Acik veritabanlari burada atlanir; asagida, uygulama dururken kopyalanir
  foreach ($k in $VeriKlasorleri) { if (Test-Path "$WwwKlasoru\$k") { Invoke-Kopya "$WwwKlasoru\$k" "$Yedek\$k" @('/XD', 'yedekler', 'backups', '/XF', '*.db', '*.db-wal', '*.db-shm') } }
  Write-Host '  [OK] Hazırlık tamam.' -ForegroundColor Green

  # ---------- DEGISIM: site kapali ----------
  Write-Host '4. Uygulama durduruluyor ve yeni sürüme geçiliyor...' -ForegroundColor Yellow
  $sure = [Diagnostics.Stopwatch]::StartNew()
  Stop-Uygulama
  foreach ($k in $VeriKlasorleri) { if (Test-Path "$WwwKlasoru\$k") { Invoke-Kopya "$WwwKlasoru\$k" "$Yedek\$k" @('/XD', 'yedekler', 'backups') } }
  Stop-Uygulama # yedek sirasinda baska bir sey baslatmis olabilir

  $DegisimBasladi = $true
  # Yeniden adlandirilamiyorsa (dosya acik) durulur: yeni surum eskisinin ustune karismasin
  if (Test-Path "$WwwKlasoru\.next") { Rename-Item "$WwwKlasoru\.next" (Split-Path $NextYedek -Leaf) }
  Move-Item "$Hazir\.next" "$WwwKlasoru\.next"
  if (Test-Path "$Hazir\node_modules") {
    if (Test-Path "$WwwKlasoru\node_modules") { Rename-Item "$WwwKlasoru\node_modules" (Split-Path $ModulYedek -Leaf) }
    Move-Item "$Hazir\node_modules" "$WwwKlasoru\node_modules"
  }
  # WebScout aday veritabani: yalnizca ilk kurulumda tohumlanir, mevcut veri korunur
  $WsTohum = Join-Path $Hazir 'tools\webscout\seed'
  if (Test-Path "$WsTohum\webscout.db") {
    $WsVeri = Join-Path $WwwKlasoru 'tools\webscout\data'
    if (-not (Test-Path "$WsVeri\webscout.db")) {
      New-Item -ItemType Directory -Path $WsVeri -Force | Out-Null
      # Copy (Move degil): dosya hedef klasorun izinlerini devralsin, uygulama havuzu yazabilsin
      Copy-Item "$WsTohum\webscout.db" "$WsVeri\webscout.db"
      Write-Host '  [OK] WebScout aday veritabanı ilk kez kuruldu.' -ForegroundColor Green
    }
    Remove-Item $WsTohum -Recurse -Force
  }
  # Kalan klasorler ve kok dosyalar; web.config en sona (iisnode onu izler)
  foreach ($k in Get-ChildItem $Hazir -Directory -Force) { Invoke-Kopya $k.FullName "$WwwKlasoru\$($k.Name)" }
  foreach ($d in Get-ChildItem $Hazir -File -Force | Sort-Object { $_.Name -eq 'web.config' }) { Copy-Item $d.FullName "$WwwKlasoru\$($d.Name)" -Force }
} catch {
  Write-Host "`n*** YAYIN BAŞARISIZ: $($_.Exception.Message) ***" -ForegroundColor Red
  try {
    if ($DegisimBasladi) { Stop-Uygulama; Restore-OncekiSurum; Start-Uygulama; Write-Host '  Önceki sürüm geri yüklendi.' -ForegroundColor Yellow }
    elseif ($HavuzDurduruldu) { Start-Uygulama; Write-Host '  Dosyalar değişmedi, site yeniden başlatıldı.' -ForegroundColor Yellow }
    else { Write-Host '  Canlı siteye dokunulmadı.' -ForegroundColor Yellow }
  } catch {
    Write-Host "*** GERİ YÜKLEME DE TAMAMLANAMADI: $($_.Exception.Message). Yedek: $Yedek ***" -ForegroundColor Red
  }
  if (Test-Path $Hazir) { Remove-Item $Hazir -Recurse -Force -ErrorAction SilentlyContinue }
  exit 1
}

Write-Host '5. Uygulama başlatılıyor...' -ForegroundColor Yellow
Start-Uygulama
Write-Host "  Site $([math]::Round($sure.Elapsed.TotalSeconds, 1)) sn kapalı kaldı (ilk açılış süresi hariç)." -ForegroundColor Gray
Remove-Item $Hazir -Recurse -Force -ErrorAction SilentlyContinue

if ($EskiSurumleriSil) { foreach ($desen in '.next_yedek_*', 'node_modules_yedek_*') {
  Get-ChildItem $WwwKlasoru -Directory -Force -Filter $desen | Sort-Object Name -Descending | Select-Object -Skip 2 | ForEach-Object {
    try { Remove-Item $_.FullName -Recurse -Force } catch { Write-Host "  [BİLGİ] $($_.Exception.Message)" -ForegroundColor Gray }
  }
} }

$canli = $false
if ($SaglikAdresi) {
  [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
  for ($i = 0; $i -lt 12 -and -not $canli; $i++) {
    try { $y = Invoke-WebRequest $SaglikAdresi -UseBasicParsing -TimeoutSec 15; $canli = $y.StatusCode -eq 200 -and "$($y.Content)".Contains($YeniSurum) } catch { }
    if (-not $canli) { Start-Sleep -Seconds 5 }
  }
}
Write-Host "Yedek: $Yedek" -ForegroundColor Gray
if ($canli) {
  Write-Host "`n=== [TEBRİKLER] YSNSOFT CANLIDA AKTİF ($YeniSurum) ===" -ForegroundColor Green
  exit 0
} else {
  Write-Host "`n*** Dosyalar yerleşti ama site yanıtı DOĞRULANAMADI ($SaglikAdresi). Siteyi elle kontrol edin. ***" -ForegroundColor Red
  Write-Host "Geri dönüş: .next klasörünü silip .next_yedek_$damga klasörünü .next yapın (node_modules_yedek_$damga varsa node_modules için de aynısı); kök dosyaları yedekten kopyalayın." -ForegroundColor Yellow
  exit 2
}
