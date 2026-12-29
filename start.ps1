param([switch]$FrontendOnly)
$ErrorActionPreference = "Stop"
$procs = @()
$pushed = $false
$services = "api-gateway","user-service","course-service","enrollment-service","class-service","admin-service"

try {
    if (-not $FrontendOnly) {
        if (-not $env:JAVA_HOME) { throw "Set JAVA_HOME to JDK 17+." }
        if (-not $env:MAIL_PASSWORD) { Write-Warning "MAIL_PASSWORD is not set, so emails will not be sent." }
        $mvn = (Get-Command mvn.cmd, mvn -ErrorAction SilentlyContinue | Select-Object -First 1).Source
        if (-not $mvn) { throw "Maven not found in PATH." }
        New-Item -ItemType Directory -Force "$PSScriptRoot\logs" | Out-Null
        foreach ($s in $services) {
            $dir = "$PSScriptRoot\backend\$s"
            if ($s -ne "api-gateway" -and -not (Test-Path "$dir\src\main\resources\firebase.json")) {
                Write-Warning "$s missing firebase.json"
            }
            $log = "$PSScriptRoot\logs\$s.log"
            # cmd.exe avoids PS 5.1 .cmd redirect/launch failures.
            $procs += Start-Process cmd.exe "/d /s /c `"`"$mvn`" spring-boot:run > `"$log`" 2>&1`"" -WorkingDirectory $dir -NoNewWindow -PassThru
        }
    }
    Push-Location "$PSScriptRoot\frontend"; $pushed = $true
    if (-not (Test-Path node_modules)) { npm install }
    npm run dev
} finally {
    if ($pushed) { Pop-Location }
    $procs | Where-Object { $_ -and -not $_.HasExited } | ForEach-Object { taskkill /PID $_.Id /T /F *> $null }
}
