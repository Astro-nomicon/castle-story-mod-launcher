param([Parameter(Mandatory=$true)][string]$Game)
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Windows.Forms,System.Drawing
[Windows.Forms.Application]::EnableVisualStyles()
$dist=(Resolve-Path "$PSScriptRoot\..\dist").Path
$exe=Join-Path $dist CastleStoryModLauncherSetup.exe
$bytes=[IO.File]::ReadAllBytes($exe)
$pe=[BitConverter]::ToInt32($bytes,60)
if([BitConverter]::ToUInt16($bytes,$pe+24+68) -ne 2){throw 'Expected Windows GUI executable'}
$a=[Reflection.Assembly]::LoadFile($exe)
$flags=[Reflection.BindingFlags]'Static,NonPublic'
$setup=$a.GetType('Installer')
$install=$setup.GetMethod('Install',$flags)
$detect=$setup.GetMethod('Detect',$flags).Invoke($null,@())
"Auto-detected: $detect"
$base=Join-Path $dist ('test-'+[Guid]::NewGuid().ToString('N'))
$fake=Join-Path $base 'Игры\Castle Story'
$app=Join-Path $fake 'resources\app\app'
New-Item -ItemType Directory -Force "$app\js"|Out-Null
foreach($file in 'Castle Story.exe','castlestory-launcher.exe','resources\app\app\js\index.js'){[IO.File]::WriteAllText((Join-Path $fake $file),'')}
$original="$Game\resources\app\app\csp\original.html"
if(!(Test-Path $original)){$original="$Game\resources\app\app\index.html"}
Copy-Item $original "$app\index.html"
function Save-View($window,$name){
    $panel=[Drawing.Bitmap]::new($window.Width,$window.Height)
    $window.DrawToBitmap($panel,([Drawing.Rectangle]::new(0,0,$window.Width,$window.Height)))
    $panel.Save("$dist\$name.png",[Drawing.Imaging.ImageFormat]::Png)
    $panel.Dispose()
}
foreach($locale in 'en','de','es','fr','ru'){
    $form=[Activator]::CreateInstance($a.GetType('SetupWindow'),[Reflection.BindingFlags]'NonPublic,Instance',$null,@('',$locale),$null)
    try{
        $form.Opacity=0; $form.ShowInTaskbar=$false; $form.Show(); [Windows.Forms.Application]::DoEvents()
        $logo=$form.Controls|Where-Object {$_ -is [Windows.Forms.PictureBox]}
        if(!$logo.Image){throw 'Missing header icon'}
        foreach($control in $form.Controls){
            if($control -ne $logo -and $logo.Bounds.IntersectsWith($control.Bounds)){
                throw "Overlapping header icon ($locale): $($control.Text)"
            }
        }
        if($form.AcceptButton.Enabled){throw 'Empty folder accepted'}
        $field=$form.Controls|Where-Object {$_ -is [Windows.Forms.TextBox]}
        $field.Text=$detect
        if(!$field.Text){$field.Text=$fake}
        if(!$form.AcceptButton.Enabled){throw 'Valid folder rejected'}
        Save-View $form "form-$locale"
        if($locale -eq 'ru'){
            $field.Text=$fake
            $running=$setup.GetMethod('Running',$flags).Invoke($null,@())
            $form.AcceptButton.PerformClick()
            if($running){
                if((Test-Path "$app\csp") -or !($form.Controls.Text -match '^Закройте игру и лаунчер, затем')){
                    throw 'Expected the installer to stop while the game is running'
                }
                Save-View $form 'blocked'
                'PASS running-game guard. Testing file installation separately in the mock folder.'
                if(!$install.Invoke($null,@([string]$fake))){throw 'Mock install failed'}
            }else{
                Save-View $form 'done'
            }
            if(!(Test-Path "$app\csp\runtime\.csp.json")){throw 'Install failed'}
        }
    }finally{$form.Dispose()}
}
if((Get-FileHash $original).Hash -ne (Get-FileHash "$app\csp\original.html").Hash){throw 'Bad backup'}
$meta=Get-Content "$app\csp\runtime\.csp.json" -Raw|ConvertFrom-Json
foreach($name in 'core.js','ui.js','style.css'){
    if((Get-FileHash "$app\csp\runtime\$name").Hash -ne $meta.hashes.$name){throw "Hash mismatch $name"}
}
if($install.Invoke($null,@([string]$fake))){throw 'Second install changed files'}
Copy-Item $original "$app\index.html" -Force
if(!$install.Invoke($null,@([string]$fake))){throw 'Steam repair failed'}
Add-Content "$app\index.html" 'local edit'
$before=(Get-FileHash "$app\index.html").Hash
$blocked=$false
try{$install.Invoke($null,@([string]$fake))}catch{$blocked=$true}
if(!$blocked -or $before -ne (Get-FileHash "$app\index.html").Hash){throw 'Unexpected overwrite'}
"PASS GUI, invalid path, install, embedded hashes, backup, repeat, Steam repair, modified file protection"
