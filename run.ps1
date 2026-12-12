# Starts Advocate Pro locally: loads .env, then runs Spring Boot via the Maven wrapper.
# Usage:  .\run.ps1        -> MySQL (fill DB_PASSWORD in .env)
#         .\run.ps1 -H2    -> no MySQL needed (in-memory demo, data resets on restart)
param([switch]$H2)
$envFile = Join-Path $PSScriptRoot ".env"
if (Test-Path $envFile) {
    Get-Content $envFile | ForEach-Object {
        $line = $_.Trim()
        if ($line -and -not $line.StartsWith("#") -and $line.Contains("=")) {
            $idx = $line.IndexOf("=")
            [Environment]::SetEnvironmentVariable($line.Substring(0, $idx).Trim(), $line.Substring($idx + 1).Trim(), "Process")
        }
    }
} else {
    Write-Warning ".env not found - copy .env.example to .env and fill in your MySQL password."
}
Set-Location $PSScriptRoot
Write-Host "Starting Advocate Pro... wait for the line: Website : http://localhost:8080" -ForegroundColor Yellow
if ($H2) { & .\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=h2" } else { & .\mvnw.cmd spring-boot:run }
