# Gera o APK de debug apontando para a API informada.
#
# Uso:
#   ./scripts/gerar-apk.ps1 -ApiUrl https://projeto-urna-api.onrender.com
#   ./scripts/gerar-apk.ps1 -ApiUrl http://192.168.1.37:8083
#
# O resultado fica em android/app/build/outputs/apk/debug/app-debug.apk
# e também em apk/projeto-urna-debug.apk (cópia versionada no repositório).

param(
  [Parameter(Mandatory = $true)]
  [string]$ApiUrl
)

$ErrorActionPreference = "Stop"

# Sem barra no final, para não gerar "//" nas chamadas (ex.: "https://api//auth/login").
$ApiUrl = $ApiUrl.TrimEnd("/")

Write-Host "Gerando APK apontando para $ApiUrl" -ForegroundColor Cyan

$env:VITE_API_URL = $ApiUrl
npm run build
if ($LASTEXITCODE -ne 0) { throw "Falha no build do front-end (npm run build)" }

npx cap sync android
if ($LASTEXITCODE -ne 0) { throw "Falha no cap sync android" }

# O Gradle precisa localizar o Android SDK. Se ANDROID_HOME nao estiver definido
# e o SDK padrao do Windows existir, usa ele (dispensa recriar local.properties).
if (-not $env:ANDROID_HOME) {
  $sdkPadrao = Join-Path $env:LOCALAPPDATA "Android\Sdk"
  if (Test-Path $sdkPadrao) { $env:ANDROID_HOME = $sdkPadrao }
}

Push-Location android
try {
  ./gradlew assembleDebug
  if ($LASTEXITCODE -ne 0) { throw "Falha no gradlew assembleDebug" }
} finally {
  Pop-Location
}

New-Item -ItemType Directory -Force apk | Out-Null
Copy-Item "android/app/build/outputs/apk/debug/app-debug.apk" "apk/projeto-urna-debug.apk" -Force

$info = Get-Item "apk/projeto-urna-debug.apk"
Write-Host ("APK pronto: apk/projeto-urna-debug.apk ({0:N0} bytes) -> {1}" -f $info.Length, $ApiUrl) -ForegroundColor Green
