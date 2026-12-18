param([ValidateSet('start','stop','test','api','db')]$Action='start')
$ErrorActionPreference='Stop'
$root=Split-Path $PSScriptRoot
Set-Location $root
$run=Join-Path $root '.local'
$data=Join-Path $run 'postgres'
New-Item -Type Directory -Force $run | Out-Null

function Assert-Exit([string]$task) {
    if ($LASTEXITCODE -ne 0) { throw "$task failed ($LASTEXITCODE)" }
}
function Get-ManagedProcess($name) {
    $file="$run\$name.pid"
    if (Test-Path $file) {
        $saved=Get-Content $file
        $proc=Get-Process -Id $saved[0] -ErrorAction SilentlyContinue
        if ($proc -and $proc.StartTime.Ticks -eq [long]$saved[1]) { return $proc }
    }
}
function Start-Component($name,$exe,$arguments,$dir,$url) {
    if (!(Get-ManagedProcess $name)) {
        $client=New-Object Net.Sockets.TcpClient
        try { $client.Connect('127.0.0.1',([uri]$url).Port) } catch [Net.Sockets.SocketException] {}
        $busy=$client.Connected
        $client.Dispose()
        if ($busy) { throw "Port already in use for $url" }
        $proc=Start-Process $exe -ArgumentList $arguments -WorkingDirectory $dir -WindowStyle Hidden -PassThru -RedirectStandardOutput "$run\$name.log" -RedirectStandardError "$run\$name.err"
        @($proc.Id,$proc.StartTime.Ticks) | Set-Content "$run\$name.pid"
    }
    for ($i=0;$i -lt 90;$i++) {
        if (!(Get-ManagedProcess $name)) { break }
        try { Invoke-WebRequest $url -UseBasicParsing -TimeoutSec 4 | Out-Null; return } catch { Start-Sleep 1 }
    }
    throw "Check $run\$name.log and $name.err"
}

if ($Action -eq 'stop') {
    foreach ($name in 'web','api') {
        $proc=Get-ManagedProcess $name
        if ($proc) { Stop-Process -InputObject $proc -Force; $proc.WaitForExit() }
    }
    if (Test-Path "$data\postmaster.pid") {
        pg_ctl -D $data -m fast -w stop
        Assert-Exit 'Database stop'
    }
    return
}
foreach ($exe in 'pg_ctl','initdb','psql','createdb') { Get-Command $exe | Out-Null }
$admin="$run\admin.key"
$app="$run\app.key"
if (!(Test-Path $data)) {
    if ((Test-Path $admin) -or (Test-Path $app)) { throw 'Existing keys without database. Inspect .local.' }
    foreach ($key in $admin,$app) {
        [Guid]::NewGuid().ToString('N') | Set-Content -Encoding ascii $key
    }
    initdb -D $data -U fd_owner -A scram-sha-256 "--pwfile=$admin" -E UTF8 --locale=C
    Assert-Exit 'Cluster creation'
}
$env:DB_USER='fastdelivery'
$env:DB_PASSWORD=Get-Content $app
$env:DB_URL='jdbc:postgresql://127.0.0.1:55432/fastdelivery'
$env:PGPASSWORD=Get-Content $admin
pg_ctl status -D $data | Out-Null
if ($LASTEXITCODE -ne 0) {
    pg_ctl -D $data -l "$run\postgres.log" -o "-p 55432 -h 127.0.0.1" -w start
    Assert-Exit 'PostgreSQL'
}
$connection=@('-h','127.0.0.1','-p','55432','-U','fd_owner','-w')
$role=psql @connection -d postgres -Atc "SELECT 1 FROM pg_roles WHERE rolname='fastdelivery'"
Assert-Exit 'Role check'
if (!$role) {
    "CREATE ROLE fastdelivery LOGIN PASSWORD '$env:DB_PASSWORD'" | psql @connection -d postgres -v ON_ERROR_STOP=1
    Assert-Exit 'Application role'
}
foreach ($db in 'fastdelivery','fastdelivery_test') {
    $exists=psql @connection -d postgres -Atc "SELECT 1 FROM pg_database WHERE datname='$db'"
    Assert-Exit 'Database check'
    if (!$exists) { createdb @connection -O fastdelivery $db; Assert-Exit $db }
}
Remove-Item Env:PGPASSWORD
if ($Action -eq 'db') { return }

$jbr='C:\Program Files\Android\Android Studio\jbr'
if (!$env:JAVA_HOME -and (Test-Path "$jbr\bin\javac.exe")) { $env:JAVA_HOME=$jbr }
if ($env:JAVA_HOME) { $env:Path="$env:JAVA_HOME\bin;$env:Path" }
Get-Command java,javac,node,npm.cmd | Out-Null
$compiler=javac -version
if ($compiler -notmatch '^javac (\d+)' -or [int]$Matches[1] -lt 21) { throw 'Set JAVA_HOME to a JDK 21 installation' }
if ([int](node -p 'parseInt(process.versions.node)') -lt 22) { throw 'Use Node 22 or newer' }
$env:NEXT_TELEMETRY_DISABLED='1'
if ($Action -eq 'test') {
    $env:DB_URL+='_test'
    & .\backend\mvnw.cmd -f backend/pom.xml verify
    Assert-Exit 'Maven verification'
} elseif (!(Get-ManagedProcess api)) {
    & .\backend\mvnw.cmd -f backend/pom.xml package -DskipTests
    Assert-Exit 'API build'
    # Windows locks a running jar. Keep Maven's target free for verification.
    Copy-Item -LiteralPath backend/target/fastdelivery-0.1.0.jar -Destination "$run\service.jar" -Force
}
if ($Action -ne 'test') {
    $operator="$run\operator.key"
    if (!(Test-Path $operator)) { [Guid]::NewGuid().ToString('N') | Set-Content -Encoding ascii $operator }
    $env:FD_OPERATOR_PASSWORD=Get-Content $operator
    Start-Component api java.exe '-Xmx512m -jar service.jar' $run 'http://127.0.0.1:8080/api/v1/status'
    Remove-Item Env:FD_OPERATOR_PASSWORD
}
if ($Action -eq 'api') { return }
Remove-Item Env:DB_PASSWORD
Set-Location apps/web
if (!(Test-Path node_modules\.bin\next.cmd)) { npm.cmd ci; Assert-Exit 'npm ci' }
if ($Action -eq 'test') {
    foreach ($task in 'lint','typecheck','build','test') { npm.cmd run $task; Assert-Exit $task }
} else {
    Start-Component web node.exe 'node_modules/next/dist/bin/next dev -H 127.0.0.1 -p 3000' $PWD.Path 'http://127.0.0.1:3000'
    Write-Host 'FastDelivery http://127.0.0.1:3000   Swagger http://127.0.0.1:8080/swagger-ui.html'
}

