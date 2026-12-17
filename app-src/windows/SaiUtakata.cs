// Sai Utakata - ছোট Windows অ্যাপ।
// কম্পিউটারে থাকা Edge (না থাকলে Chrome, তারপর Brave) দিয়ে সাইটটা আলাদা অ্যাপ-জানালায় খোলে, ঠিকানার ঘর ছাড়া।
// কোনোটাই না থাকলে সাধারণ ব্রাউজারে খোলে।
// বানানো: build.ps1 (Windows-এর নিজের C# কম্পাইলার দিয়ে, কিছু নামাতে হয় না)
using System;
using System.Diagnostics;
using System.IO;
using System.Reflection;
using Microsoft.Win32;

[assembly: AssemblyTitle("Sai Utakata")]
[assembly: AssemblyProduct("Sai Utakata")]
[assembly: AssemblyDescription("Sai Utakata - class 9-10 physics revision")]
[assembly: AssemblyCompany("Sai Utakata")]
[assembly: AssemblyCopyright("Sai Utakata")]
[assembly: AssemblyVersion("1.0.0.0")]
[assembly: AssemblyFileVersion("1.0.0.0")]

static class App
{
    const string Url = "https://sai-utakata.github.io/UTAKATA_OPS_23/?app=win";

    static string Find(string exe, params string[] tails)
    {
        foreach (RegistryKey root in new[] { Registry.CurrentUser, Registry.LocalMachine })
        {
            try
            {
                using (RegistryKey k = root.OpenSubKey(@"SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\" + exe))
                {
                    string p = k == null ? null : k.GetValue("") as string;
                    if (!string.IsNullOrEmpty(p) && File.Exists(p.Trim('"'))) return p.Trim('"');
                }
            }
            catch { }
        }
        string[] bases = {
            Environment.GetEnvironmentVariable("ProgramFiles(x86)"),
            Environment.GetEnvironmentVariable("ProgramFiles"),
            Environment.GetEnvironmentVariable("ProgramW6432"),
            Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData)
        };
        foreach (string b in bases)
        {
            if (string.IsNullOrEmpty(b)) continue;
            foreach (string t in tails)
            {
                string p = Path.Combine(b, t);
                if (File.Exists(p)) return p;
            }
        }
        return null;
    }

    [STAThread]
    static void Main()
    {
        string[][] browsers = {
            new[] { "edge", "msedge.exe", @"Microsoft\Edge\Application\msedge.exe" },
            new[] { "chrome", "chrome.exe", @"Google\Chrome\Application\chrome.exe" },
            new[] { "brave", "brave.exe", @"BraveSoftware\Brave-Browser\Application\brave.exe" }
        };
        string data = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "SaiUtakata");
        foreach (string[] b in browsers)
        {
            string path = Find(b[1], b[2]);
            if (path == null) continue;
            try
            {
                // আলাদা প্রোফাইল: অ্যাপটা নিজের জানালায় চলে, আর শুরু থেকেই ভিডিওর শব্দ চলে
                string dir = Path.Combine(data, b[0]);
                Directory.CreateDirectory(dir);
                string args = "--app=\"" + Url + "\" --user-data-dir=\"" + dir + "\" --no-first-run --no-default-browser-check" +
                              " --autoplay-policy=no-user-gesture-required --window-size=1280,800";
                Process.Start(new ProcessStartInfo(path, args) { UseShellExecute = false });
                return;
            }
            catch { }
        }
        try { Process.Start(new ProcessStartInfo("https://sai-utakata.github.io/UTAKATA_OPS_23/") { UseShellExecute = true }); } catch { }
    }
}
