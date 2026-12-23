# =====================================================================
# YSNSOFT — CANLIYA DEPLOY PAKETLEME BETİĞİ (ysnsoft.com)
# =====================================================================
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

Write-Host "`n=== [1/4] YSNSOFT Production Build Başlatılıyor ===" -ForegroundColor Cyan
# node:sqlite'in stderr'e yazdigi ExperimentalWarning, ErrorActionPreference='Stop' altinda
# PowerShell'de NativeCommandError'a donusup paketlemeyi yarida kesiyordu (derleme aslinda basarili).
# Uyariyi susturarak build adiminin bu yanlis hatayla durmasini engelliyoruz.
$env:NODE_NO_WARNINGS = '1'
npm run build
if ($LASTEXITCODE -ne 0 -or -not (Test-Path '.next\BUILD_ID')) {
  Write-Host '*** Next.js BUILD HATASI! Paketleme iptal edildi. ***' -ForegroundColor Red
  return
}
Write-Host '  [OK] Next.js 16 Production Build başarıyla tamamlandı.' -ForegroundColor Green

Write-Host "`n=== [2/4] Dağıtım Klasörü Hazırlanıyor (_deploy) ===" -ForegroundColor Cyan
if (Test-Path _deploy) { Remove-Item _deploy -Recurse -Force }
New-Item -ItemType Directory _deploy\www | Out-Null

# Robocopy ile .next kopyala (.turbo, cache, map hariç)
robocopy .next _deploy\www\.next /E /XD cache dev .turbo /XF trace *.map *.log *.tmp* /NFL /NDL /NJH /NJS /NP | Out-Null
if (Test-Path public) {
  robocopy public _deploy\www\public /E /XD cache .cache /XF *.map *.log *.tmp* /NFL /NDL /NJH /NJS /NP | Out-Null
}

# Gerekli kök dosyaları ve klasörleri ekle
Copy-Item package.json, package-lock.json, next.config.ts, start.js, web.config _deploy\www\
if (Test-Path data) {
  # Canlı veritabanı dosyaları pakete girmez: sunucudaki gerçek talepler, randevular,
  # faturalar, site listesi, yonetici hesaplari (sifre ozetleri) ve islem kaydi
  # yerel kopyalarla ezilmesin. (Yoksa sunucu varsayılanları üretir.)
  # mail-log.jsonl ve scheduler\ (e-posta kaydi, zamanlanmis islerin "bugun yapildi" isaretleri) da sunucuya ozeldir.
  # push-vapid.json (bildirim anahtari) ASLA ezilmemeli: ezilirse telefonlardaki tum bildirim abonelikleri gecersiz olur.
  robocopy data _deploy\www\data /E /XD scheduler posta kasa yedekler /XF leads.json appointments.json invoices.json system-settings.json testimonials.json offer-requests.json customer-care.json text-corrections.json sales-regions.json partners.json published-sites.json site-legal.json publish-known_hosts sites.json geo-settings.json admin-users.json admin-audit.log mail-log.jsonl push-vapid.json push-subs.json notifications.json notif-seen.json posta-bildirim-ayarlari.json posta-otomatik-yanit.json posta-otomatik-yanit-log.json last-crash.json *.tmp *.yedek *.bozuk-* /NFL /NDL /NJH /NJS /NP | Out-Null
}
if (Test-Path scripts) {
  robocopy scripts _deploy\www\scripts /E /NFL /NDL /NJH /NJS /NP | Out-Null
}
if (Test-Path tools\webscout\src) {
  # WebScout (yonetim paneli > Musteri Adaylari): yalnizca arac kodu pakete girer.
  # Sunucudaki aday veritabani (tools\webscout\data) ASLA ezilmez: durumlar ve ziyaret notlari orada yasar.
  robocopy tools\webscout _deploy\www\tools\webscout /E /XD data out node_modules seed /XF *.log /NFL /NDL /NJH /NJS /NP | Out-Null
  if (Test-Path tools\webscout\data\webscout.db) {
    # Ilk kurulum tohumu: sunucuda veritabani yoksa SUNUCUDA-UYGULA bunu data\ altina kopyalar, varsa siler.
    node --no-warnings tools\webscout\src\cli.js snapshot _deploy\www\tools\webscout\seed\webscout.db
    if ($LASTEXITCODE -ne 0) { Write-Host '*** WebScout veritabani kopyasi alinamadi. Paketleme iptal. ***' -ForegroundColor Red; return }
  }
  Write-Host '  [OK] WebScout araci pakete eklendi.' -ForegroundColor Green
}
if (Test-Path .env.local) {
  Copy-Item .env.local _deploy\www\.env.production
}

# Temizlik
Get-ChildItem _deploy\www -Recurse -Force -Directory | Where-Object { $_.Name -in @('cache', 'dev', '.cache', '.turbo') } | Remove-Item -Recurse -Force
Get-ChildItem _deploy\www -Recurse -Force -File | Where-Object { $_.Extension -in @('.map', '.log') -or $_.Name -eq 'trace' } | Remove-Item -Force

Write-Host "`n=== [3/4] Sunucu Uygulama Betiği Üretiliyor (SUNUCUDA-UYGULA.ps1) ===" -ForegroundColor Cyan
# Kaynak: scripts\sunucuda-uygula.ps1
Copy-Item scripts\sunucuda-uygula.ps1 _deploy\SUNUCUDA-UYGULA.ps1

Write-Host "`n=== [4/4] Zip Paketi Oluşturuluyor (_deploy\ysnsoft-next.zip) ===" -ForegroundColor Cyan
Compress-Archive -Path '_deploy\www\*' -DestinationPath '_deploy\ysnsoft-next.zip' -Force
$zipBoyut = [math]::Round((Get-Item '_deploy\ysnsoft-next.zip').Length / 1MB, 2)
Write-Host "  [OK] Paket hazırlandı: _deploy\ysnsoft-next.zip ($zipBoyut MB)" -ForegroundColor Green

Write-Host "`n=================================================================" -ForegroundColor Green
Write-Host " YSNSOFT DEPLOY PAKETİ HAZIR!" -ForegroundColor Green
Write-Host " Sunucuya kopyalanacak dosyalar:" -ForegroundColor White
Write-Host "   1. _deploy\ysnsoft-next.zip ($zipBoyut MB)" -ForegroundColor Cyan
Write-Host "   2. _deploy\SUNUCUDA-UYGULA.ps1" -ForegroundColor Cyan
Write-Host "=================================================================" -ForegroundColor Green
