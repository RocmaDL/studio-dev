// Une notification de bureau, dans un terminal, quand un long travail se termine.
import { spawn } from 'node:child_process'

export function notifier(titre, texte) {
  const propre = t => String(t).replace(/["'`$\\\r\n]/g, ' ').slice(0, 160)
  const [programme, args] =
    process.platform === 'darwin'
      ? ['osascript', ['-e', `display notification "${propre(texte)}" with title "${propre(titre)}"`]]
      : process.platform === 'win32'
        ? ['powershell', ['-NoProfile', '-WindowStyle', 'Hidden', '-Command', `Add-Type -AssemblyName System.Windows.Forms; $n = New-Object System.Windows.Forms.NotifyIcon; $n.Icon = [System.Drawing.SystemIcons]::Information; $n.Visible = $true; $n.ShowBalloonTip(5000, '${propre(titre)}', '${propre(texte)}', 'Info'); Start-Sleep 6; $n.Dispose()`]]
        : ['notify-send', ['--app-name=Claude', propre(titre), propre(texte)]]
  const enfant = spawn(programme, args, { detached: true, stdio: 'ignore', windowsHide: true })
  enfant.on('error', () => {}) // Outil absent : pas de notification, rien d’autre à faire.
  enfant.unref()
}
