Set sh = CreateObject("WScript.Shell")
sh.CurrentDirectory = "C:\Users\HanZ\Desktop\construcao-site\construcao-site"
sh.Run "cmd /c npm run dev", 0, False