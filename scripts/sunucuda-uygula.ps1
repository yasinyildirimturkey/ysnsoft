# =====================================================================
# YSNSOFT — SUNUCUDA UYGULA (Plesk / IIS ysnsoft.com)
#
# Sira: havuzu durdur -> yedek al -> paketi ac -> ayarlari koru -> bagimliliklar -> baslat -> dogrula.
# Herhangi bir adim hata verirse onceki surum geri yuklenir ve betik HATA ile biter.
# Yedekler bu betigin yanindaki "sunucu-yedek" klasorune yazilir (web kokunun disinda).
# =====================================================================
param(
  [string] $WwwKlasoru = 'C:\Inetpub\vhosts\ysnsoft.com\httpdocs',
  [string] $ZipDosyasi = (Join-Path $PSScriptRoot 'ysnsoft-next.zip'),
  # Bos birakilirsa site klasorunden bulunur
  [string] $HavuzAdi = '',
  # Havuz durdurulamiyorsa yine de devam et (veri yedegi tutarsiz olabilir)
  [switch] $HavuzsuzDevam,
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
$HavuzDurduruldu = $false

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

function Start-Uygulama {
  if ($script:HavuzDurduruldu) { Start-WebAppPool -Name $script:HavuzAdi; $script:HavuzDurduruldu = $false }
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
}

try {
  Write-Host '1. Uygulama durduruluyor...' -ForegroundColor Yellow
  try {
    if (-not $HavuzAdi) { $HavuzAdi = Find-Havuz }
    if ($HavuzAdi) {
      Import-Module WebAdministration
      if ((Get-WebAppPoolState -Name $HavuzAdi).Value -ne 'Stopped') {
        Stop-WebAppPool -Name $HavuzAdi
        $HavuzDurduruldu = $true
        for ($i = 0; $i -lt 60 -and (Get-WebAppPoolState -Name $HavuzAdi).Value -ne 'Stopped'; $i++) { Start-Sleep -Milliseconds 500 }
        if ((Get-WebAppPoolState -Name $HavuzAdi).Value -ne 'Stopped') { throw 'havuz 30 sn içinde durmadı' }
        Start-Sleep -Seconds 2
      }
      Write-Host "  [OK] Havuz durduruldu: $HavuzAdi" -ForegroundColor Green
    } elseif (-not $HavuzsuzDevam) { throw 'siteye ait ayrı bir uygulama havuzu bulunamadı' }
  } catch {
    if (-not $HavuzsuzDevam) { throw "Uygulama durdurulamadı ($($_.Exception.Message)). -HavuzAdi verin ya da siteyi Plesk'ten durdurup -HavuzsuzDevam ile çalıştırın." }
    Write-Host '  [UYARI] Havuz durdurulmadan devam ediliyor.' -ForegroundColor Yellow
  }

  Write-Host "2. Yedek alınıyor: $Yedek" -ForegroundColor Yellow
  New-Item -ItemType Directory -Path $Yedek -Force | Out-Null
  foreach ($d in $KokDosyalar) { if (Test-Path "$WwwKlasoru\$d") { Copy-Item "$WwwKlasoru\$d" "$Yedek\$d" } }
  foreach ($k in 'data', 'tools\webscout\data') {
    if (Test-Path "$WwwKlasoru\$k") {
      robocopy "$WwwKlasoru\$k" "$Yedek\$k" /E /XD yedekler backups /R:2 /W:2 /NFL /NDL /NJH /NJS /NP | Out-Null
      if ($LASTEXITCODE -ge 8) { throw "$k yedeklenemedi (robocopy $LASTEXITCODE)" }
    }
  }
  Write-Host '  [OK] Ayarlar ve veriler yedeklendi.' -ForegroundColor Green

  Write-Host "3. Paket açılıyor: $WwwKlasoru" -ForegroundColor Yellow
  # Yeniden adlandirilamiyorsa (dosya acik) durulur: yeni surum eskisinin ustune karismasin
  if (Test-Path "$WwwKlasoru\.next") { Rename-Item "$WwwKlasoru\.next" (Split-Path $NextYedek -Leaf) }
  Expand-Archive -Path $ZipDosyasi -DestinationPath $WwwKlasoru -Force
  if (-not (Test-Path "$WwwKlasoru\.next\BUILD_ID")) { throw 'pakette .next\BUILD_ID yok' }
  Write-Host '  [OK] Dosyalar açıldı.' -ForegroundColor Green

  # Sunucudaki ayar dosyasi HER anahtar icin gecerlidir; paket yalniz sunucuda hic olmayan anahtarlari ekler.
  # (Eskiden yalniz 10 anahtar korunuyordu, digerleri gelistirme bilgisayarindaki degerlerle eziliyordu.)
  if (Test-Path "$Yedek\.env.production") {
    $sunucu = Read-EnvAnahtarlari "$Yedek\.env.production"
    $paket = Read-EnvAnahtarlari $EnvDosyasi
    $eklenen = @($paket.Keys | Where-Object { -not $sunucu.Contains($_) })
    $farkli = @($paket.Keys | Where-Object { $sunucu.Contains($_) -and $sunucu[$_] -cne $paket[$_] })
    $satirlar = New-Object System.Collections.Generic.List[string]
    $satirlar.AddRange([System.IO.File]::ReadAllLines("$Yedek\.env.production"))
    foreach ($a in $eklenen) { $satirlar.Add($paket[$a]) }
    # BOM'suz UTF-8: Next.js ilk satirdaki anahtari BOM yuzunden kacirmasin
    [System.IO.File]::WriteAllLines($EnvDosyasi, $satirlar, (New-Object System.Text.UTF8Encoding($false)))
    Write-Host '  [OK] Sunucu ayarları korundu.' -ForegroundColor Green
    if ($eklenen.Count) { Write-Host ('  [BİLGİ] Paketten eklenen yeni anahtarlar: ' + ($eklenen -join ', ')) -ForegroundColor Yellow }
    if ($farkli.Count) { Write-Host ('  [BİLGİ] Değeri pakettekinden farklı, sunucudaki korundu: ' + ($farkli -join ', ')) -ForegroundColor Yellow }
  }
  if (-not (Read-EnvAnahtarlari $EnvDosyasi).Contains('POSTA_SIFRE_ANAHTARI')) {
    Write-Host '  [UYARI] POSTA_SIFRE_ANAHTARI tanımlı değil: posta hesabı kaydedilemez, kayıtlı parolalar açılamaz.' -ForegroundColor Yellow
  }

  # WebScout aday veritabani: yalnizca ilk kurulumda tohumlanir, mevcut veri korunur
  $WsTohum = Join-Path $WwwKlasoru 'tools\webscout\seed'
  if (Test-Path "$WsTohum\webscout.db") {
    $WsVeri = Join-Path $WwwKlasoru 'tools\webscout\data'
    if (-not (Test-Path "$WsVeri\webscout.db")) {
      New-Item -ItemType Directory -Path $WsVeri -Force | Out-Null
      # Copy (Move degil): dosya hedef klasorun izinlerini devralsin, uygulama havuzu yazabilsin
      Copy-Item "$WsTohum\webscout.db" "$WsVeri\webscout.db"
      Write-Host '  [OK] WebScout aday veritabanı ilk kez kuruldu.' -ForegroundColor Green
    } else {
      Write-Host '  [OK] WebScout aday veritabanı korundu (sunucudaki veri geçerli).' -ForegroundColor Green
    }
    Remove-Item $WsTohum -Recurse -Force
  }

  # Bagimliliklar: package-lock.json degistiyse (ya da hangi surumle kuruldugu bilinmiyorsa) yeniden kurulur
  $Kilit = (Get-FileHash "$WwwKlasoru\package-lock.json" -Algorithm SHA256).Hash
  $Isaret = Join-Path $WwwKlasoru 'node_modules\.ysn-kilit'
  if ((Test-Path "$WwwKlasoru\node_modules\next") -and (Test-Path $Isaret) -and ((Get-Content $Isaret -TotalCount 1) -eq $Kilit)) {
    Write-Host '4. Bağımlılıklar güncel.' -ForegroundColor Green
  } else {
    Write-Host '4. Bağımlılıklar kuruluyor (npm ci)...' -ForegroundColor Yellow
    if (Test-Path "$WwwKlasoru\node_modules") { Rename-Item "$WwwKlasoru\node_modules" (Split-Path $ModulYedek -Leaf) }
    Push-Location $WwwKlasoru
    try {
      npm ci --omit=dev
      $npmKodu = $LASTEXITCODE
    } finally { Pop-Location }
    if ($npmKodu -ne 0) { throw "npm ci başarısız (kod $npmKodu)" }
    if (-not (Test-Path "$WwwKlasoru\node_modules\next")) { throw 'npm ci bitti ama node_modules\next yok' }
    Set-Content -Path $Isaret -Value $Kilit -Encoding ascii
    Write-Host '  [OK] Bağımlılıklar kuruldu.' -ForegroundColor Green
  }
} catch {
  Write-Host "`n*** YAYIN BAŞARISIZ: $($_.Exception.Message) ***" -ForegroundColor Red
  try {
    Restore-OncekiSurum
    Start-Uygulama
    Write-Host '  Önceki sürüm geri yüklendi.' -ForegroundColor Yellow
  } catch {
    Write-Host "*** GERİ YÜKLEME DE TAMAMLANAMADI: $($_.Exception.Message). Yedek: $Yedek ***" -ForegroundColor Red
  }
  exit 1
}

Write-Host '5. Uygulama başlatılıyor...' -ForegroundColor Yellow
Start-Uygulama

# Eski surumlerden son 2'si kalir
foreach ($desen in '.next_yedek_*', 'node_modules_yedek_*') {
  Get-ChildItem $WwwKlasoru -Directory -Force -Filter $desen | Sort-Object Name -Descending | Select-Object -Skip 2 | ForEach-Object {
    try { Remove-Item $_.FullName -Recurse -Force } catch { Write-Host "  [BİLGİ] $($_.Exception.Message)" -ForegroundColor Gray }
  }
}

$canli = $false
if ($SaglikAdresi) {
  [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
  for ($i = 0; $i -lt 12 -and -not $canli; $i++) {
    try { $canli = (Invoke-WebRequest $SaglikAdresi -UseBasicParsing -TimeoutSec 15).StatusCode -eq 200 } catch { Start-Sleep -Seconds 5 }
  }
}
Write-Host "Yedek: $Yedek" -ForegroundColor Gray
if ($canli) {
  Write-Host "`n=== [TEBRİKLER] YSNSOFT CANLIDA AKTİF ===" -ForegroundColor Green
} else {
  Write-Host "`n*** Dosyalar yerleşti ama site yanıtı DOĞRULANAMADI ($SaglikAdresi). Siteyi elle kontrol edin. ***" -ForegroundColor Red
  Write-Host "Geri dönüş: .next klasörünü silip .next_yedek_$damga klasörünü .next yapın (node_modules_yedek_$damga varsa node_modules için de aynısı); kök dosyaları yedekten kopyalayın." -ForegroundColor Yellow
  exit 2
}
