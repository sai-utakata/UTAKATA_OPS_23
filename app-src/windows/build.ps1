# Windows অ্যাপ বানায়: physics-world\download\SaiUtakata.exe
# চালাও:  powershell -ExecutionPolicy Bypass -File app-src\windows\build.ps1
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$root = Resolve-Path (Join-Path $here '..\..')
$csc = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
if (-not (Test-Path $csc)) { $csc = Join-Path $env:WINDIR 'Microsoft.NET\Framework\v4.0.30319\csc.exe' }
New-Item -ItemType Directory -Force (Join-Path $root 'download') | Out-Null
$out = Join-Path $root 'download\SaiUtakata.exe'
& $csc /nologo /target:winexe /optimize+ "/win32icon:$(Join-Path $here 'app.ico')" "/out:$out" (Join-Path $here 'SaiUtakata.cs')
if ($LASTEXITCODE -eq 0) { "built $out ($((Get-Item $out).Length) bytes)" }
