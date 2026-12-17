# Android অ্যাপ বানায়: physics-world\download\SaiUtakata.apk  (Gradle ছাড়া, সরাসরি Android SDK-র টুল দিয়ে)
# Chrome-এর Custom Tabs অংশ: libs\customtabs-aidl.jar (androidx.browser 1.10.0 থেকে নেওয়া)
# লাগে: C:\Android\Sdk (platforms\android-36, build-tools\36.1.0), Java 17+, Python
# চালাও:  powershell -ExecutionPolicy Bypass -File app-src\android\build.ps1
# সই করার চাবি: C:\Android\keys\saiutakata.jks  (প্রথমবার নিজে বানায়। এটা হারালে পরের আপডেট পুরোনো অ্যাপের ওপর বসবে না, তাই কপি রেখে দিও)
$ErrorActionPreference = 'Stop'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$root = (Resolve-Path (Join-Path $here '..\..')).Path
$sdk = 'C:\Android\Sdk'; $bt = "$sdk\build-tools\36.1.0"; $jar = "$sdk\platforms\android-36\android.jar"
$b = Join-Path $here 'build'
function Run($exe) { & $exe @args; if ($LASTEXITCODE -ne 0) { throw "failed: $exe $args" } }

if (Test-Path $b) { Remove-Item -Recurse -Force $b }
New-Item -ItemType Directory -Force "$b\gen", "$b\classes", "$b\dex" | Out-Null

# ১. ছবি/আইকন আর ম্যানিফেস্ট
Run "$bt\aapt2.exe" compile --dir "$here\res" -o "$b\res.zip"
Run "$bt\aapt2.exe" link -o "$b\base.apk" -I $jar --manifest "$here\AndroidManifest.xml" --java "$b\gen" --min-sdk-version 24 --target-sdk-version 36 "$b\res.zip"

# ২. কোড
$src = @(Get-ChildItem -Recurse "$here\src", "$b\gen" -Filter *.java | ForEach-Object FullName)
Run javac -encoding UTF-8 -source 11 -target 11 '-Xlint:-options' -classpath "$jar;$here\libs\customtabs-aidl.jar" -d "$b\classes" @src
$cls = @(Get-ChildItem -Recurse "$b\classes" -Filter *.class | ForEach-Object FullName)
Run "$bt\d8.bat" --release --min-api 24 --lib $jar --output "$b\dex" @cls "$here\libs\customtabs-aidl.jar"

# ৩. জোড়া লাগানো, সাজানো, সই
Copy-Item "$b\base.apk" "$b\unsigned.apk"
Run python -I -c "import sys,zipfile; z=zipfile.ZipFile(sys.argv[1],'a',zipfile.ZIP_DEFLATED); z.write(sys.argv[2],'classes.dex'); z.close()" "$b\unsigned.apk" "$b\dex\classes.dex"
Run "$bt\zipalign.exe" -p -f 4 "$b\unsigned.apk" "$b\aligned.apk"

$keys = 'C:\Android\keys'; $ks = "$keys\saiutakata.jks"; $pf = "$keys\saiutakata-password.txt"
if (-not (Test-Path $ks)) {
  New-Item -ItemType Directory -Force $keys | Out-Null
  $pw = -join ((48..57) + (65..90) + (97..122) | Get-Random -Count 24 | ForEach-Object { [char]$_ })
  [IO.File]::WriteAllText($pf, $pw + "`n")
  Run keytool -genkeypair -keystore $ks -alias sai -keyalg RSA -keysize 2048 -validity 10000 -storepass $pw -keypass $pw -dname "CN=Sai Utakata"
}
New-Item -ItemType Directory -Force "$root\download" | Out-Null
$out = "$root\download\SaiUtakata.apk"
Run "$bt\apksigner.bat" sign --ks $ks --ks-key-alias sai --ks-pass "file:$pf" --v4-signing-enabled false --out $out "$b\aligned.apk"
Run "$bt\apksigner.bat" verify $out
"built $out ($((Get-Item $out).Length) bytes)"
