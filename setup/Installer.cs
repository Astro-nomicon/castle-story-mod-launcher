using System;
using System.IO;
using System.Text;
using System.Text.RegularExpressions;
using System.Diagnostics;
using System.Reflection;
using System.Security.Cryptography;
using System.Collections.Generic;
using Microsoft.Win32;

internal static class Installer {
    internal const string Marker="<!-- CSP -->";
    static readonly UTF8Encoding Utf8=new UTF8Encoding(false,true);
    static string App(string game){return Path.Combine(game,@"resources\app\app");}
    internal static bool IsGame(string game){
        return !String.IsNullOrWhiteSpace(game)
            && File.Exists(Path.Combine(game,"Castle Story.exe"))
            && File.Exists(Path.Combine(game,"castlestory-launcher.exe"))
            && File.Exists(Path.Combine(App(game),"index.html"))
            && File.Exists(Path.Combine(App(game),@"js\index.js"));
    }
    internal static IEnumerable<string> Libraries(string steam){
        if(String.IsNullOrEmpty(steam))yield break;
        yield return steam;
        var file=Path.Combine(steam,@"steamapps\libraryfolders.vdf");
        if(!File.Exists(file))yield break;
        foreach(string line in File.ReadLines(file)){
            var match=Regex.Match(line,"^\\s*\"path\"\\s*\"([^\"]+)\"",RegexOptions.IgnoreCase);
            if(match.Success)yield return match.Groups[1].Value.Replace(@"\\",@"\");
        }
    }
    internal static string Detect(){
        var paths=new List<string>();
        try{
            paths.Add(Registry.GetValue(@"HKEY_CURRENT_USER\Software\Valve\Steam","SteamPath",null) as string);
            paths.Add(Registry.GetValue(@"HKEY_LOCAL_MACHINE\SOFTWARE\WOW6432Node\Valve\Steam","InstallPath",null) as string);
        }catch(System.Security.SecurityException){}
        paths.Add(Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86),"Steam"));
        foreach(var root in paths){
            try{
                foreach(var library in Libraries(root)){
                    var game=Path.Combine(library,@"steamapps\common\Castle Story");
                    if(IsGame(game))return Path.GetFullPath(game);
                }
            }catch(IOException){}catch(UnauthorizedAccessException){}catch(ArgumentException){}
        }
        foreach(var drive in DriveInfo.GetDrives()){
            if(drive.DriveType!=DriveType.Fixed)continue;
            var game=Path.Combine(drive.Name,@"SteamLibrary\steamapps\common\Castle Story");
            if(IsGame(game))return game;
        }
        return "";
    }
    static string Hash(string file){
        using(var sha=SHA256.Create())
        using(var stream=File.OpenRead(file))
            return BitConverter.ToString(sha.ComputeHash(stream)).Replace("-","");
    }
    static void CheckPath(string path){
        if((File.GetAttributes(path)&FileAttributes.ReparsePoint)!=0)throw new InvalidDataException();
    }
    static void Extract(string key,string target){
        using(var input=typeof(Installer).Assembly.GetManifestResourceStream(key))
        using(var output=File.Open(target,FileMode.CreateNew,FileAccess.Write,FileShare.None)){
            if(input==null)throw new InvalidDataException();
            input.CopyTo(output);
        }
    }
    internal static string Patch(string text){
        const string entry="require('./js/index.js');";
        if(!text.Contains("<head>") || !text.Contains(entry) || !text.Contains("<button class=\"box play\">") || text.Contains(Marker))
            throw new InvalidDataException();
        const string head=Marker+"\n<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'self' file: data:; connect-src file:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'\">\n<link rel=\"stylesheet\" href=\"./csp/runtime/style.css\">\n";
        return text.Replace("<head>","<head>"+head).Replace(entry,entry+" window.jQuery(function(){try{require('./csp/runtime/ui.js')}catch(e){console.error(e);alert(e.message)}});");
    }
    internal static bool Running(){
        return Process.GetProcessesByName("castlestory-launcher").Length>0 || Process.GetProcessesByName("Castle Story").Length>0;
    }
    internal static bool Install(string game){
        if(!IsGame(game))throw new InvalidDataException();
        string app=App(game),html=Path.Combine(app,"index.html"),dest=Path.Combine(app,"csp");
        string runtime=Path.Combine(dest,"runtime"),backup=Path.Combine(dest,"original.html"),stamp=Path.Combine(dest,"patched.sha256");
        CheckPath(html);
        var original=Hash(html);
        string text=File.ReadAllText(html,Utf8);
        bool existing=Directory.Exists(dest);
        if(existing){
            CheckPath(dest);
            foreach(string file in new[]{backup,stamp,runtime,Path.Combine(runtime,".csp.json"),Path.Combine(runtime,"core.js"),Path.Combine(runtime,"ui.js"),Path.Combine(runtime,"style.css")}){
                if(!File.Exists(file)&&!Directory.Exists(file))throw new InvalidDataException();
                CheckPath(file);
            }
            if(text.Contains(Marker)){
                if(!String.Equals(original,File.ReadAllText(stamp).Trim(),StringComparison.OrdinalIgnoreCase))throw new InvalidDataException();
                return false;
            }
            // Steam may have restored index.html. Keep the existing, possibly newer runtime.
            if(original!=Hash(backup))throw new InvalidDataException();
        }
        var patched=Patch(text);
        string staging=Path.Combine(app,"csp-setup-"+Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(staging);
        bool moved=false;
        try{
            var temp=Path.Combine(staging,"index.tmp");
            File.WriteAllText(temp,patched,Utf8);
            var expected=Hash(temp);
            if(!existing){
                string package=Path.Combine(staging,"csp");
                string target=Path.Combine(package,"runtime");
                Directory.CreateDirectory(target);
                foreach(var name in new[]{"core.js","ui.js","style.css",".csp.json"})Extract(name,Path.Combine(target,name));
                File.Copy(html,Path.Combine(package,"original.html"));
                File.WriteAllText(Path.Combine(package,"patched.sha256"),expected,Utf8);
                Directory.Move(package,dest);
                moved=true;
            }else if(!String.Equals(expected,File.ReadAllText(stamp).Trim(),StringComparison.OrdinalIgnoreCase)){
                // Preserve the original backup and update only the fingerprint on relink.
                var next=Path.Combine(staging,"stamp.tmp");
                File.WriteAllText(next,expected,Utf8);
                File.Replace(next,stamp,null);
            }
            if(Hash(html)!=original)throw new InvalidDataException();
            File.Replace(temp,html,null);
            return true;
        }catch{
            if(moved && Hash(html)==original)Directory.Move(dest,Path.Combine(staging,"csp"));
            throw;
        }finally{
            try{Directory.Delete(staging,true);}catch(IOException){}catch(UnauthorizedAccessException){}
        }
    }
}
