$ErrorActionPreference = "Stop"

$mvn = "C:\Users\rajes\.m2\wrapper\dists\apache-maven-3.10.2-bin\52rb6p36hsf7shr1q6d1tp6eph\apache-maven-3.10.2\bin\mvn.cmd"
$root = "a:\Placify"
$logDir = Join-Path $root "logs"
New-Item -ItemType Directory -Force -Path $logDir | Out-Null

$services = @(
    @{ name = "auth-service"; path = "$root\backend\auth-service"; port = 8081 },
    @{ name = "student-service"; path = "$root\backend\student-service"; port = 8082 },
    @{ name = "job-service"; path = "$root\backend\job-service"; port = 8083 },
    @{ name = "application-service"; path = "$root\backend\application-service"; port = 8084 }
)

foreach ($svc in $services) {
    Write-Host "Packaging $($svc.name)..." -ForegroundColor Cyan
    & $mvn -f "$($svc.path)\pom.xml" package -DskipTests -q
    $jar = Get-ChildItem "$($svc.path)\target\*.jar" | Where-Object { $_.Name -notlike "*.original" } | Select-Object -First 1
    Write-Host "Starting $($svc.name) on port $($svc.port)..." -ForegroundColor Green
    Start-Process -FilePath "java" `
        -ArgumentList "-jar", $jar.FullName `
        -WorkingDirectory $svc.path `
        -RedirectStandardOutput "$logDir\$($svc.name).log" `
        -RedirectStandardError "$logDir\$($svc.name).err.log" `
        -WindowStyle Hidden
}

Write-Host "All 4 Placify microservices launched. Logs in $logDir" -ForegroundColor Lime
