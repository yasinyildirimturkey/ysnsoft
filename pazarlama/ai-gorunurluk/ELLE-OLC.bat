@echo off
REM Elle yapay zeka gorunurluk olcumu (24.12.2026). Cift tiklayin. Sonuc: raporlar klasoru.
cd /d "%~dp0"
set "SAGLAYICI="
choice /c EH /n /m "Claude da sorulsun mu? Kredi harcar. (E/H) "
if errorlevel 255 exit /b 1
if errorlevel 2 goto olc
if not errorlevel 1 exit /b 1
set "SAGLAYICI=openai gemini perplexity grok claude"
:olc
echo Olcum suruyor, pencere kapanana kadar bekleyin...
call "%~dp0IZLE.bat" elle
echo Bitti. Raporlar: %~dp0raporlar
pause
