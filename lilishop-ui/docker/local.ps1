param([ValidateSet('start', 'stop', 'status')][string]$Action = 'start')
$ErrorActionPreference = 'Stop'
$configFile = Join-Path $PSScriptRoot 'compose.local.yaml'
$secretsFile = Join-Path $PSScriptRoot '../../.lili-local.env'
if (-not (Test-Path -LiteralPath $secretsFile)) {
  if ($Action -ne 'start') { throw 'No local environment yet' }
  $generator = [System.Security.Cryptography.RandomNumberGenerator]::Create()
  $settings = foreach ($key in 'DB_SECRET','CACHE_SECRET','JWT_SECRET') {
    $bytes = New-Object byte[] 32
    $generator.GetBytes($bytes)
    "$key=" + [BitConverter]::ToString($bytes).Replace('-', '')
  }
  $generator.Dispose()
  Set-Content -LiteralPath $secretsFile -Value $settings -Encoding Ascii
}
$parameters = @('compose', '--env-file', $secretsFile, '-f', $configFile)
switch ($Action) {
  'start' { docker @parameters up -d --build }
  'stop' { docker @parameters stop }
  'status' { docker @parameters ps }
}
exit $LASTEXITCODE
