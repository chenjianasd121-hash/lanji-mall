param([switch]$DemoOnly)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$node = (Get-Command node.exe).Source
$apps = @(@{ Name = 'buyer'; Port = 5173; Demo = 'true' })
if (-not $DemoOnly) {
    $apps += @(
        @{ Name = 'buyer'; Port = 10000; Demo = 'false' },
        @{ Name = 'seller'; Port = 10002; Demo = 'false' },
        @{ Name = 'manager'; Port = 10003; Demo = 'false' }
    )
}
$original = $env:VITE_STOREFRONT_DEMO
try {
    foreach ($app in $apps) {
        $port = $app.Port
        $dir = Join-Path $root $app.Name
        $vite = Join-Path $dir 'node_modules/vite/bin/vite.js'
        if (-not (Test-Path -LiteralPath $vite)) { throw "Run pnpm install --frozen-lockfile in $root first." }
        if (Get-NetTCPConnection -State Listen -LocalPort $port -ErrorAction SilentlyContinue) {
            Write-Output "Port $port is in use, leaving its process alone."
            continue
        }
        $env:VITE_STOREFRONT_DEMO = $app.Demo
        $p = Start-Process -FilePath $node -ArgumentList 'node_modules/vite/bin/vite.js','--host','127.0.0.1','--port',$port,'--strictPort' -WorkingDirectory $dir -WindowStyle Hidden -RedirectStandardOutput (Join-Path $dir "node_modules/lili-$port.log") -RedirectStandardError (Join-Path $dir "node_modules/lili-$port.err") -PassThru
        Write-Output "$($app.Name) http://127.0.0.1:$port/ (PID $($p.Id))"
    }
} finally {
    $env:VITE_STOREFRONT_DEMO = $original
}
