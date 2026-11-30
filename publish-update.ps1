# Выпустить обновление Storm 2.0 для друзей и пересобрать ZIP на рабочем столе.
# Запуск:  powershell -ExecutionPolicy Bypass -File C:\Users\ramaz\StormApp\publish-update.ps1
# Друзья получат обновление автоматически (приложение проверяет раз в 3 часа и при запуске).
$ErrorActionPreference = 'Stop'
$APP  = 'C:\Users\ramaz\StormApp'
$REPO = 'ramazan19575-del/storm2-updates'
$WORK = Join-Path $env:TEMP 'storm-publish'
$DIST = Join-Path $env:TEMP 'storm-dist\Storm 2.0'
$TAR  = "$env:SystemRoot\System32\tar.exe"
$code = @('main.js', 'core.js', 'preload.js', 'package.json', 'launch.vbs', 'install.ps1', 'renderer', 'assets')

# 1. версия +1
$pj = Get-Content "$APP\package.json" -Raw | ConvertFrom-Json
$v = [version]$pj.version; $new = "$($v.Major).$($v.Minor).$($v.Build + 1)"
(Get-Content "$APP\package.json" -Raw) -replace '"version":"[^"]+"', "`"version`":`"$new`"" | % { [IO.File]::WriteAllText("$APP\package.json", $_) }
Write-Host "Версия $new"

# 2. архив обновления (только код)
Remove-Item $WORK -Recurse -Force -ErrorAction SilentlyContinue; New-Item -ItemType Directory $WORK | Out-Null
if (-not (Test-Path "$WORK\repo\.git")) { gh repo clone $REPO "$WORK\repo" -- -q }
$zip = "$WORK\repo\update.zip"; Remove-Item $zip -ErrorAction SilentlyContinue
Push-Location $APP; & $TAR -a -cf $zip @code; Pop-Location
$sha = (Get-FileHash $zip -Algorithm SHA256).Hash.ToLower()
@{ version = $new; url = "https://raw.githubusercontent.com/$REPO/main/update.zip"; sha256 = $sha } | ConvertTo-Json | Set-Content "$WORK\repo\latest.json" -Encoding ascii
Push-Location "$WORK\repo"; git add -A; git -c user.name=Storm -c user.email=storm@users.noreply.github.com commit -qm "Storm $new"; git push -q; Pop-Location
Write-Host "Обновление $new опубликовано"

# 3. полный ZIP на рабочий стол
foreach ($c in $code) { Remove-Item "$DIST\$c" -Recurse -Force -ErrorAction SilentlyContinue; Copy-Item "$APP\$c" "$DIST\$c" -Recurse }
$out = "$env:USERPROFILE\Desktop\Storm 2.0.zip"; Remove-Item $out -ErrorAction SilentlyContinue
Push-Location (Split-Path $DIST); & $TAR -a -cf $out 'Storm 2.0'; Pop-Location
Write-Host "Готово: $out"
