# Local play (Windows PowerShell)

Run `./Start-Game.ps1` from the project folder. It starts Vite in the background, checks that the local page responds, and opens it in your regular browser at `http://localhost:5173/`. Keep using that browser tab to play. The in-app browser may be unable to access local servers because it runs in a separate network environment.

To stop the background server, run `./Stop-Game.ps1`. Logs are written under `work/`.

If PowerShell blocks the script because of execution policy, start the game with:

```powershell
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

Then open `http://localhost:5173/` in your regular browser.
