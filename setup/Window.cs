using System;
using System.IO;
using System.Drawing;
using System.Windows.Forms;
using System.Globalization;
using System.Reflection;

internal sealed class SetupWindow : Form {
    readonly TextBox folder=new TextBox();
    readonly Button browse=new Button(),install=new Button(),cancel=new Button();
    readonly Label status=new Label(),lead=new Label(),caption=new Label();
    readonly Color ink=Color.FromArgb(21,37,48),gold=Color.FromArgb(255,199,26);
    readonly int lang;
    bool complete;
    string T(string en,string ru,string fr,string de,string es){return new[]{en,ru,fr,de,es}[lang];}
    Label Write(Label label,string text,int x,int y,int w,int h,float size,FontStyle weight,Color color){
        label.Bounds=new Rectangle(x,y,w,h);
        label.Font=new Font("Segoe UI",size,weight);label.ForeColor=color;
        label.BackColor=Color.Transparent;label.Text=text;
        label.TextAlign=ContentAlignment.MiddleLeft;
        Controls.Add(label);return label;
    }
    void ActionButton(Button button,string title,int x,int y,int width,bool primary){
        button.Bounds=new Rectangle(x,y,width,40);
        button.Text=title;button.ForeColor=ink;button.BackColor=primary?gold:Color.White;
        button.Font=new Font("Segoe UI",10,FontStyle.Bold);
        button.FlatStyle=FlatStyle.Flat;button.FlatAppearance.BorderColor=primary?ink:Color.FromArgb(177,190,197);
        button.Cursor=Cursors.Hand;Controls.Add(button);
    }
    protected override void OnPaintBackground(PaintEventArgs e){
        base.OnPaintBackground(e);
        using(var brush=new SolidBrush(ink))e.Graphics.FillRectangle(brush,0,0,ClientSize.Width,lead.Top-10*lead.Top/116);
        using(var brush=new SolidBrush(gold))e.Graphics.FillRectangle(brush,0,0,6,lead.Top-10*lead.Top/116);
    }
    internal SetupWindow(string detected,string locale){
        lang=Math.Max(0,Array.IndexOf(new[]{"en","ru","fr","de","es"},locale));
        AutoScaleDimensions=new SizeF(96,96);AutoScaleMode=AutoScaleMode.Dpi;
        ClientSize=new Size(644,400);FormBorderStyle=FormBorderStyle.FixedDialog;
        Text="Castle Story Mod Launcher";StartPosition=FormStartPosition.CenterScreen;
        MaximizeBox=false;MinimizeBox=true;BackColor=Color.FromArgb(245,248,249);
        Icon=Icon.ExtractAssociatedIcon(typeof(SetupWindow).Assembly.Location);
        var version=Assembly.GetExecutingAssembly().GetName().Version.ToString(3);
        Write(new Label(),T("LAUNCHER SETUP","УСТАНОВКА ЛАУНЧЕРА","INSTALLATION DU LANCEUR","LAUNCHER-INSTALLATION","INSTALACIÓN DEL INICIADOR")+"   /   "+version,32,14,495,25,9,FontStyle.Bold,gold);
        Write(new Label(),Text,29,38,498,52,22,FontStyle.Bold,Color.White);
        Controls.Add(new PictureBox { Image=new Bitmap(typeof(SetupWindow),"Castle.png"), Bounds=new Rectangle(544,21,64,64), SizeMode=PictureBoxSizeMode.Zoom, BackColor=ink });
        Write(lead,T("Close the game and launcher. Select the game folder and click Install.",
          "Закройте игру и лаунчер. Выберите папку с игрой и нажмите «Установить».",
          "Fermez le jeu et son lanceur. Sélectionnez le dossier du jeu et cliquez sur Installer.",
          "Schließe das Spiel und den Launcher. Wähle den Spielordner und klicke auf Installieren.",
          "Cierra el juego y el iniciador. Selecciona la carpeta del juego y pulsa Instalar."),32,116,582,58,11,FontStyle.Regular,ink);
        Write(caption,T("Game folder","Папка игры","Dossier du jeu","Spielordner","Carpeta del juego"),32,180,580,26,10,FontStyle.Bold,ink);
        folder.Font=new Font("Segoe UI",11);folder.Bounds=new Rectangle(35,218,436,31);
        folder.Text=detected;folder.AccessibleName=caption.Text;Controls.Add(folder);
        ActionButton(browse,T("Browse…","Обзор…","Parcourir…","Durchsuchen…","Examinar…"),485,211,126,false);
        Write(status,"",32,254,585,65,10,FontStyle.Regular,ink);
        ActionButton(cancel,T("Cancel","Отмена","Annuler","Abbrechen","Cancelar"),319,335,126,false);
        ActionButton(install,T("Install","Установить","Installer","Installieren","Instalar"),457,335,154,true);
        AcceptButton=install;CancelButton=cancel;
        cancel.Click+=delegate{Close();};
        browse.Click+=delegate{
            using(var picker=new FolderBrowserDialog()){
                picker.Description=T("Select the folder containing Castle Story.exe","Выберите папку, в которой лежит Castle Story.exe","Choisissez le dossier contenant Castle Story.exe","Ordner mit Castle Story.exe auswählen","Selecciona la carpeta que contiene Castle Story.exe");
                picker.ShowNewFolderButton=false;
                if(Directory.Exists(PathValue))picker.SelectedPath=PathValue;
                if(picker.ShowDialog(this)==DialogResult.OK)folder.Text=picker.SelectedPath;
            }
        };
        folder.TextChanged+=delegate{UpdatePath();};
        install.Click+=delegate{Apply();};
        UpdatePath();
        ActiveControl=install.Enabled?(Control)install:browse;
    }
    string PathValue {get{return folder.Text.Trim().Trim('"');}}
    void UpdatePath(){
        try{install.Enabled=Installer.IsGame(PathValue);}catch(ArgumentException){install.Enabled=false;}
        status.ForeColor=install.Enabled?Color.FromArgb(15,107,82):ink;
        status.Text=install.Enabled?T("Castle Story found","Castle Story найдена","Castle Story détecté","Castle Story gefunden","Castle Story detectado"):
            T("Select the folder containing Castle Story.exe.","Выберите папку, в которой лежит Castle Story.exe.","Sélectionnez le dossier contenant Castle Story.exe.","Wähle den Ordner mit Castle Story.exe.","Elige la carpeta que contiene Castle Story.exe.");
    }
    void Error(string text){status.ForeColor=Color.FromArgb(165,43,34);status.Text=text;}
    internal void Apply(){
        if(complete){Close();return;}
        if(!install.Enabled)return;
        if(Installer.Running()){
            Error(T("Close the game and launcher, then try again.","Закройте игру и лаунчер, затем повторите установку.","Fermez le jeu et le lanceur, puis réessayez.","Schließe Spiel und Launcher und versuche es erneut.","Cierra el juego y el iniciador e inténtalo de nuevo."));return;
        }
        try{
            bool changed=Installer.Install(PathValue);
            complete=true;
            lead.Text=changed?T("Installation complete","Установка завершена","Installation terminée","Installation abgeschlossen","Instalación completada"):
                T("The launcher is already installed.","Лаунчер уже установлен.","Le lanceur est déjà installé.","Der Launcher ist bereits installiert.","El iniciador ya está instalado.");
            lead.Font=new Font("Segoe UI",16,FontStyle.Bold);
            caption.Visible=folder.Visible=browse.Visible=cancel.Visible=false;
            status.Bounds=new Rectangle(32,178,575,128);
            status.Font=new Font("Segoe UI",11);
            status.TextAlign=ContentAlignment.TopLeft;status.ForeColor=ink;
            status.Text=T("Launch Castle Story from Steam. To add the optional mod, choose Mods → Castle Story Plus → Add.",
                "Запустите Castle Story через Steam. Чтобы установить мод, откройте «Моды» → «Castle Story Plus» → «Добавить».",
                "Lancez Castle Story depuis Steam. Pour installer le mod, choisissez Mods → Castle Story Plus → Ajouter.",
                "Starte Castle Story über Steam. Für die Mod wähle Mods → Castle Story Plus → Hinzufügen.",
                "Abre Castle Story en Steam. Para instalar el mod elige Mods → Castle Story Plus → Añadir.");
            install.Text=T("Done","Готово","Terminer","Fertig","Listo");
            CancelButton=install;
        }catch(UnauthorizedAccessException){
            Error(T("No write access to this folder.","Нет прав на запись в папку игры.","Accès en écriture refusé.","Kein Schreibzugriff auf diesen Ordner.","No tienes permiso de escritura."));
        }catch(InvalidDataException){
            Error(T("Unsupported or modified launcher. Check the game files in Steam.","Неизвестная версия или изменённые файлы лаунчера. Проверьте файлы игры в Steam.","Lanceur incompatible. Vérifiez les fichiers dans Steam.","Inkompatibler Launcher. Prüfe die Dateien in Steam.","Iniciador incompatible. Verifica los archivos en Steam."));
        }catch(Exception e){Error(T("Installation failed. ","Ошибка установки. ","Échec de l’installation. ","Fehler bei der Installation. ","Error de instalación. ")+e.Message);}
    }
    [STAThread] static void Main(){
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        Application.Run(new SetupWindow(Installer.Detect(),CultureInfo.CurrentUICulture.TwoLetterISOLanguageName));
    }
}
