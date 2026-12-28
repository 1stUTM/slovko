using System;
using System.Drawing;
using System.IO;
using System.Windows.Forms;
using Microsoft.Web.WebView2.WinForms;
using Microsoft.Web.WebView2.Core;

class SlovkoWindow : Form {
    readonly WebView2 web = new WebView2();
    const string Origin = "https://slovko.invalid/";
    [STAThread] static void Main(){
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        Application.Run(new SlovkoWindow());
    }
    SlovkoWindow(){
        Text="Slovko";
        Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        StartPosition=FormStartPosition.CenterScreen;
        Size=new Size(1190,850);
        MinimumSize=new Size(400,540);
        AutoScaleMode=AutoScaleMode.Dpi;
        web.Dock=DockStyle.Fill;
        Controls.Add(web);
        Shown+=Open;
    }
    async void Open(object sender,EventArgs args){
        try {
            string home=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"Slovko","Profile");
            var environment=await CoreWebView2Environment.CreateAsync(null,home);
            await web.EnsureCoreWebView2Async(environment);
            var core=web.CoreWebView2;
            core.SetVirtualHostNameToFolderMapping("slovko.invalid",Path.Combine(Application.StartupPath,"assets"),CoreWebView2HostResourceAccessKind.DenyCors);
            core.Settings.AreDefaultContextMenusEnabled=false;
            core.Settings.IsStatusBarEnabled=false;
            core.NavigationStarting+=(o,e)=>{
                if(e.Uri.StartsWith(Origin,StringComparison.Ordinal))return;
                e.Cancel=true;
                if(e.IsUserInitiated && e.Uri=="https://raw.githubusercontent.com/1stUTM/slovko/main/downloads/Slovko-Windows.zip")
                    System.Diagnostics.Process.Start(e.Uri);
            };
            core.PermissionRequested+=(o,e)=>{
                if(!e.Uri.StartsWith(Origin,StringComparison.Ordinal)||e.PermissionKind!=CoreWebView2PermissionKind.Microphone)
                    e.State=CoreWebView2PermissionState.Deny;
            };
            core.Navigate(Origin+"index.html");
        }catch(Exception ex){
            MessageBox.Show("Не удалось запустить Slovko. Проверь наличие Microsoft Edge WebView2 Runtime.\n"+ex.Message,"Slovko");
            Close();
        }
    }
}
