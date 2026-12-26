# Ejecutar desde la instalación de AURUM. No finaliza procesos ni modifica el historial.
$ErrorActionPreference = 'Stop'
$url = 'http://127.0.0.1:8726/'
function Test-AurumPanel {
    try {
        $result = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 3
        return ($result.StatusCode -eq 200 -and $result.Content.Contains('simulate-paper') -and $result.Content.Contains('AURUM'))
    } catch { return $false }
}
if (-not (Test-AurumPanel)) {
    if (Get-NetTCPConnection -LocalPort 8726 -State Listen -ErrorAction SilentlyContinue) {
        throw 'Puerto ocupado. No se ha detenido ningun proceso.'
    }
    $app = if (Test-Path -LiteralPath "$PSScriptRoot\panel-v2.cjs") { 'panel-v2.cjs' } else { 'ecoagent.cjs' }
    if (-not (Test-Path -LiteralPath "$PSScriptRoot\$app")) { throw 'Falta el panel de AURUM' }
    $node = (Get-Command node.exe -CommandType Application).Source
    Start-Process -FilePath $node -WorkingDirectory $PSScriptRoot -ArgumentList $app
    Start-Sleep -Seconds 2
    if (-not (Test-AurumPanel)) { throw 'No se pudo verificar el panel. Revisar la ventana de Node.' }
}
Start-Process $url
