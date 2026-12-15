# Small local server for the admin panel. Only this computer can reach it.
# It serves the site folder and saves changes to data\content.js and media\.
param([switch]$NoBrowser)
$ErrorActionPreference = 'Stop'
$root = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))

function Show-Message($text) {
  Add-Type -AssemblyName System.Windows.Forms
  [void][Windows.Forms.MessageBox]::Show($text, 'Sai Utakata Admin')
}
function Open-Page($port) { if (-not $NoBrowser) { Start-Process "http://localhost:$port/admin/" } }

try {
  # Already running for this same folder? Then just open the page again.
  $listener = $null; $port = 0
  foreach ($p in 8790..8809) {
    try {
      $l = New-Object Net.HttpListener
      $l.Prefixes.Add("http://localhost:$p/"); $l.Start()
      $listener = $l; $port = $p; break
    } catch {
      try {
        $r = [Net.WebRequest]::Create("http://localhost:$p/api/ping"); $r.Timeout = 1500; $r.Proxy = $null; $r.Headers.Add('X-Admin', '1')
        $s = New-Object IO.StreamReader($r.GetResponse().GetResponseStream(), [Text.Encoding]::UTF8)
        if ($s.ReadToEnd() -eq $root) { Open-Page $p; exit }
      } catch { }
    }
  }
  if (-not $listener) { throw 'No free port between 8790 and 8809.' }

  $shared = [hashtable]::Synchronized(@{ root = $root; last = [DateTime]::UtcNow; quit = $false; gate = (New-Object object) })

  $handler = {
    param($ctx, $shared)
    $q = $ctx.Request; $a = $ctx.Response; $root = $shared.root
    $utf8 = New-Object Text.UTF8Encoding($false)
    $data = Join-Path $root 'data'; $media = Join-Path $root 'media'; $backups = Join-Path $data 'backups'
    $types = @{ '.html' = 'text/html; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'; '.css' = 'text/css; charset=utf-8'; '.json' = 'application/json; charset=utf-8'
      '.jpg' = 'image/jpeg'; '.jpeg' = 'image/jpeg'; '.png' = 'image/png'; '.gif' = 'image/gif'; '.webp' = 'image/webp'; '.mp4' = 'video/mp4'; '.webm' = 'video/webm'; '.mov' = 'video/mp4'; '.woff2' = 'font/woff2' }
    $okMedia = '.jpg', '.jpeg', '.png', '.gif', '.webp', '.mp4', '.webm', '.mov'

    function Send-Text($text, $code = 200, $type = 'text/plain; charset=utf-8') {
      $b = $utf8.GetBytes([string]$text); $a.StatusCode = $code; $a.ContentType = $type; $a.ContentLength64 = $b.Length
      if ($q.HttpMethod -ne 'HEAD') { $a.OutputStream.Write($b, 0, $b.Length) }
    }
    function Get-Arg($name) { # query text is always UTF-8 here
      foreach ($kv in $q.Url.Query.TrimStart('?').Split('&')) { $x = $kv.Split('=', 2); if ($x[0] -eq $name -and $x.Length -eq 2) { return [Uri]::UnescapeDataString($x[1]) } }
      return ''
    }
    # A bare file name only: no folders, no "..", a known extension.
    function Test-Name($n, $ext) { return $n -and $n -eq [IO.Path]::GetFileName($n) -and $n.IndexOfAny([IO.Path]::GetInvalidFileNameChars()) -lt 0 -and $ext -contains [IO.Path]::GetExtension($n).ToLower() }

    try {
      $a.Headers['Cache-Control'] = 'no-cache'; $a.Headers['X-Content-Type-Options'] = 'nosniff'
      $path = [Uri]::UnescapeDataString($q.Url.AbsolutePath)
      if ($path.StartsWith('/api/')) {
        # Other web sites cannot send this header, so they cannot use the API.
        if ($q.Headers['X-Admin'] -ne '1') { Send-Text 'forbidden' 403; return }
        if ($path -eq '/api/ping') { if ($q.Headers['X-Beat']) { $shared.last = [DateTime]::UtcNow }; Send-Text $root; return }
        $shared.last = [DateTime]::UtcNow
        $post = $q.HttpMethod -eq 'POST'
        if ($path -eq '/api/list') {
          $m = @(); foreach ($f in (New-Object IO.DirectoryInfo $media).GetFiles()) { if ($okMedia -contains $f.Extension.ToLower()) { $m += @{ name = $f.Name; size = $f.Length } } }
          $b = @(); if ([IO.Directory]::Exists($backups)) { foreach ($f in (New-Object IO.DirectoryInfo $backups).GetFiles('*.js')) { $b += $f.Name } }
          [Array]::Sort($b); [Array]::Reverse($b)
          Send-Text (ConvertTo-Json @{ media = @($m); backups = @($b) } -Depth 4 -Compress) 200 $types['.json']; return
        }
        if ($path -eq '/api/save' -and $post) {
          $s = New-Object IO.StreamReader($q.InputStream, $utf8); $text = $s.ReadToEnd()
          if ([Text.Encoding]::UTF8.GetByteCount($text) -ne $q.ContentLength64 -or -not $text.StartsWith('window.SITE = {') -or -not $text.TrimEnd().EndsWith('};')) { Send-Text 'incomplete data' 400; return }
          [Threading.Monitor]::Enter($shared.gate)
          try {
            [void][IO.Directory]::CreateDirectory($backups); $file = Join-Path $data 'content.js'; $tmp = "$file.new"
            [IO.File]::WriteAllText($tmp, $text, $utf8)
            if ([IO.File]::Exists($file)) {
              $bk = Join-Path $backups ([DateTime]::Now.ToString('yyyy-MM-dd HH-mm-ss') + '.js')
              [IO.File]::Copy($file, $bk, $true); [IO.File]::Delete($file)
            }
            [IO.File]::Move($tmp, $file)
            $old = @([IO.Directory]::GetFiles($backups, '*.js')); [Array]::Sort($old)
            for ($i = 0; $i -lt $old.Length - 40; $i++) { [IO.File]::Delete($old[$i]) }
          } finally { [Threading.Monitor]::Exit($shared.gate) }
          Send-Text 'ok'; return
        }
        if ($path -eq '/api/upload' -and $post) {
          $n = Get-Arg 'name'
          if (-not (Test-Name $n $okMedia)) { Send-Text 'bad file type' 400; return }
          $ext = [IO.Path]::GetExtension($n).ToLower(); $base = [IO.Path]::GetFileNameWithoutExtension($n) -replace '[^A-Za-z0-9_-]+', '-'
          $base = $base.Trim('-'); if (-not $base) { $base = 'file' }; if ($base.Length -gt 40) { $base = $base.Substring(0, 40) }
          [Threading.Monitor]::Enter($shared.gate)
          try { $name = "$base$ext"; $i = 2; while ([IO.File]::Exists((Join-Path $media $name))) { $name = "$base-$i$ext"; $i++ }; $file = Join-Path $media $name; $o = [IO.File]::Create($file) } finally { [Threading.Monitor]::Exit($shared.gate) }
          try { $q.InputStream.CopyTo($o) } finally { $o.Dispose() }
          if ((New-Object IO.FileInfo $file).Length -ne $q.ContentLength64) { [IO.File]::Delete($file); Send-Text 'incomplete upload' 400; return }
          Send-Text $name; return
        }
        if ($path -eq '/api/delete' -and $post) {
          $n = Get-Arg 'name'; $file = Join-Path $media $n
          if (-not (Test-Name $n $okMedia) -or -not [IO.File]::Exists($file)) { Send-Text 'not found' 404; return }
          # To the Recycle Bin, so a mistake can be undone.
          Add-Type -AssemblyName Microsoft.VisualBasic
          [Microsoft.VisualBasic.FileIO.FileSystem]::DeleteFile($file, 'OnlyErrorDialogs', 'SendToRecycleBin'); Send-Text 'ok'; return
        }
        if ($path -eq '/api/quit' -and $post) { $shared.quit = $true; Send-Text 'ok'; return }
        Send-Text 'not found' 404; return
      }

      if ($path.EndsWith('/')) { $path += 'index.html' }
      $file = [IO.Path]::GetFullPath((Join-Path $root $path.TrimStart('/')))
      if (-not $file.StartsWith($root.TrimEnd('\') + '\') -or -not [IO.File]::Exists($file)) { Send-Text 'not found' 404; return }
      $t = $types[[IO.Path]::GetExtension($file).ToLower()]; if (-not $t) { Send-Text 'not found' 404; return }
      $f = New-Object IO.FileStream($file, 'Open', 'Read', 'ReadWrite, Delete')
      try {
        $len = $f.Length; $from = 0L; $to = $len - 1; $a.ContentType = $t; $a.Headers['Accept-Ranges'] = 'bytes'
        if ($q.Headers['Range'] -match '^bytes=(\d*)-(\d*)$' -and ($matches[1] -or $matches[2])) {
          if ($matches[1]) { $from = [long]$matches[1]; if ($matches[2]) { $to = [Math]::Min([long]$matches[2], $len - 1) } } else { $from = [Math]::Max(0, $len - [long]$matches[2]) }
          if ($from -gt $to) { $a.Headers['Content-Range'] = "bytes */$len"; $a.StatusCode = 416; return }
          $to = [Math]::Min($to, $from + 2MB - 1); $a.StatusCode = 206; $a.Headers['Content-Range'] = "bytes $from-$to/$len"
        }
        $left = $to - $from + 1; $a.ContentLength64 = $left
        if ($q.HttpMethod -ne 'HEAD') {
          [void]$f.Seek($from, 'Begin'); $buf = New-Object byte[] 262144
          while ($left -gt 0) { $n = $f.Read($buf, 0, [Math]::Min($buf.Length, $left)); if ($n -le 0) { break }; $a.OutputStream.Write($buf, 0, $n); $left -= $n }
        }
      } finally { $f.Dispose() }
    } catch { try { Send-Text $_.Exception.Message 500 } catch { } } finally { try { $a.Close() } catch { try { $a.Abort() } catch { } } }
  }

  $pool = [RunspaceFactory]::CreateRunspacePool(1, 24); $pool.Open(); $jobs = New-Object Collections.ArrayList
  Open-Page $port
  $next = $listener.GetContextAsync(); $seen = [DateTime]::UtcNow
  # Stops by itself a few minutes after the admin page is closed.
  while (-not $shared.quit -and ([DateTime]::UtcNow - $shared.last).TotalMinutes -lt 6) {
    $now = [DateTime]::UtcNow; if (($now - $seen).TotalSeconds -gt 60) { $shared.last = $now }; $seen = $now # the computer was asleep
    if ($next.Wait(500)) {
      $ps = [PowerShell]::Create(); $ps.RunspacePool = $pool; [void]$ps.AddScript($handler).AddArgument($next.Result).AddArgument($shared)
      [void]$jobs.Add(@{ ps = $ps; h = $ps.BeginInvoke() }); $next = $listener.GetContextAsync()
    }
    foreach ($j in @($jobs)) { if ($j.h.IsCompleted) { $j.ps.Dispose(); $jobs.Remove($j) } }
  }
  Start-Sleep -Milliseconds 300; $listener.Stop()
} catch { Show-Message ("Could not start the admin panel.`n`n" + $_.Exception.Message) }
# Do not wait for connections that a closed browser left behind.
[Environment]::Exit(0)
