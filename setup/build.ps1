$ErrorActionPreference='Stop'
Push-Location "$PSScriptRoot\.."
try {
    $out=New-Item -ItemType Directory -Force dist
    $info=Get-Content launcher.json -Raw | ConvertFrom-Json
    $hashes=@{}
    $resources=@()
    foreach($name in 'core.js','ui.js','style.css'){
        $hashes[$name]=(Get-FileHash "runtime\$name").Hash.ToLowerInvariant()
        $resources+="/resource:runtime\$name,$name"
    }
    $info|Add-Member -NotePropertyName hashes -NotePropertyValue $hashes
    [IO.File]::WriteAllText("$out\metadata.json",($info|ConvertTo-Json -Depth 4),[Text.UTF8Encoding]::new($false))
    $resources+='/resource:dist\metadata.json,.csp.json'
    $ver=[version]$info.version
    "[assembly:System.Reflection.AssemblyVersion(""$ver.0"")] [assembly:System.Reflection.AssemblyProduct(""Castle Story Mod Launcher"")] [assembly:System.Reflection.AssemblyTitle(""Castle Story Mod Launcher Setup"")]"|Set-Content dist\Version.cs -Encoding ASCII
    Add-Type -AssemblyName System.Drawing
    $bmp=[Drawing.Bitmap]::new(128,128)
    $canvas=[Drawing.Graphics]::FromImage($bmp)
    $canvas.ScaleTransform(2,2)
    $canvas.SmoothingMode=[Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $canvas.Clear([Drawing.Color]::FromArgb(21,37,48))
    $gold=[Drawing.SolidBrush]::new([Drawing.Color]::FromArgb(255,199,26))
    $canvas.FillRectangle($gold,11,23,42,29)
    foreach($x in 11,27,43){$canvas.FillRectangle($gold,$x,12,10,12)}
    $brush=[Drawing.SolidBrush]::new([Drawing.Color]::FromArgb(21,37,48))
    $canvas.FillEllipse($brush,25,32,14,14)
    $canvas.FillRectangle($brush,25,39,14,14)
    # Icon.FromHandle(...).Save() reduces this artwork to a 4-bit palette.
    # Embed the same full-colour PNG in the header and in a single-frame ICO.
    try{$bmp.Save("$out\Castle.png",[Drawing.Imaging.ImageFormat]::Png)}
    finally{$canvas.Dispose();$gold.Dispose();$brush.Dispose();$bmp.Dispose()}
    $resources+='/resource:dist\Castle.png,Castle.png'
    $png=[IO.File]::ReadAllBytes("$out\Castle.png")
    $ico=[IO.BinaryWriter]::new([IO.File]::Create("$out\Setup.ico"))
    try{
        $ico.Write([byte[]](0,0,1,0,1,0)) # ICONDIR
        $ico.Write([byte[]](128,128,0,0,1,0,32,0)) # width, height, palette, reserved, planes, bpp
        $ico.Write($png.Length)
        $ico.Write(22) # 6-byte header + 16-byte entry
        $ico.Write($png)
    }finally{$ico.Dispose()}
    $argsCsc=@('/nologo','/codepage:65001','/optimize+','/target:winexe','/win32icon:dist\Setup.ico','/win32manifest:setup\app.manifest','/r:System.Drawing.dll','/r:System.Windows.Forms.dll')+$resources+@('setup\Installer.cs','setup\Window.cs','dist\Version.cs')
    $compiler="$env:WINDIR\Microsoft.NET\Framework\v4.0.30319\csc.exe"
    & $compiler /out:dist\CastleStoryModLauncherSetup.exe $argsCsc
    if($LASTEXITCODE){throw 'Installer build failed'}
    [IO.File]::WriteAllText("$out\Readme.txt",([IO.File]::ReadAllText("$PSScriptRoot\Readme.txt") -replace "\r?\n",[Environment]::NewLine),[Text.UTF8Encoding]::new($true))
    $guide=[IO.File]::ReadAllText("$out\Readme.txt")
    if($guide.Contains('\r\n') -or !$guide.Contains([Environment]::NewLine + [Environment]::NewLine)){
        throw 'Readme.txt must contain real paragraph breaks'
    }
} finally { Pop-Location }
