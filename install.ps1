param([string]$Game, [switch]$Uninstall)
$ErrorActionPreference='Stop'
if(!$Game){$Game=Read-Host 'Castle Story folder (Steam > Manage > Browse local files)'}
$Game=(Resolve-Path -LiteralPath $Game.Trim('"')).Path
if(Get-Process -Name 'castlestory-launcher','Castle Story' -ErrorAction SilentlyContinue){throw 'Close the game and launcher first'}
$app=Join-Path $Game 'resources\app\app'
$html=Join-Path $app 'index.html'
$dest=Join-Path $app 'csp'
$bak=Join-Path $dest 'original.html'
$hashFile=Join-Path $dest 'patched.sha256'
$utf8=New-Object System.Text.UTF8Encoding($false)
function Write-Utf8($file,$value){[IO.File]::WriteAllText($file,$value,$utf8)}
if(!(Test-Path -LiteralPath "$Game\Castle Story.exe") -or !(Test-Path -LiteralPath $html)){throw 'Invalid game folder'}
if((Test-Path $dest) -and ((Get-Item $dest).Attributes -band [IO.FileAttributes]::ReparsePoint)){throw 'Unexpected link'}
$source=[IO.File]::ReadAllText($html)
if($source.Contains('<!-- CSP -->')){
    if(!(Test-Path $bak) -or (Get-FileHash $html).Hash -ne (Get-Content $hashFile -Raw)){throw 'Launcher was modified. Check files manually.'}
    if($Uninstall){
        Copy-Item -LiteralPath $bak -Destination $html -Force
        Write-Host 'Original launcher restored. Installed mods were kept.'
        return
    }
    Write-Host 'Already installed.'
    return
}
if($Uninstall){throw 'Manager not installed'}
$entry="require('./js/index.js');"
if(!$source.Contains($entry) -or !$source.Contains('<button class="box play">')){throw 'Unsupported launcher layout'}
$inject=@"
<!-- CSP -->
<meta http-equiv="Content-Security-Policy" content="default-src 'self' file: data:; connect-src file:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'">
<link rel="stylesheet" href="./csp/runtime/style.css">
"@
$patch=$source.Replace('<head>',"<head>$inject").Replace($entry,$entry+" window.jQuery(function(){try{require('./csp/runtime/ui.js')}catch(e){console.error(e);alert(e.message)}});")
if(!$patch.Contains('<!-- CSP -->')){throw 'Missing head'}
if(!(Test-Path $dest)){New-Item -ItemType Directory -Path $dest|Out-Null}
elseif(!(Test-Path $bak)){throw 'Unmanaged csp directory'}
if(!(Test-Path "$dest\runtime")){
    $meta=Get-Content "$PSScriptRoot\launcher.json" -Raw |ConvertFrom-Json
    $sums=@{}
    New-Item -ItemType Directory -Path "$dest\runtime"|Out-Null
    foreach($name in 'core.js','ui.js','style.css'){
        Copy-Item "$PSScriptRoot\runtime\$name" "$dest\runtime\$name"
        $sums[$name]=(Get-FileHash "$dest\runtime\$name").Hash.ToLowerInvariant()
    }
    $meta|Add-Member -NotePropertyName hashes -NotePropertyValue $sums
    Write-Utf8 "$dest\runtime\.csp.json" ($meta|ConvertTo-Json -Depth 4)
}
Copy-Item -LiteralPath $html -Destination $bak -Force
Write-Utf8 "$dest\patched.tmp" $patch
Write-Utf8 $hashFile (Get-FileHash "$dest\patched.tmp").Hash
[IO.File]::Replace("$dest\patched.tmp",$html,"$dest\last.html")
Write-Host 'Castle Story Mod Launcher installed.'
