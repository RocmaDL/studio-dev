# Installe Studio Dev sur Windows, avec PowerShell 5.1 ou plus.
#   irm https://raw.githubusercontent.com/RocmaDL/studio-dev/main/installer.ps1 | iex
# Avec les packs à la carte, écrire d'abord :  $env:STUDIO_DEV_PACKS = 'jeux atelier'
# Le relancer met à jour. Il ne touche ni aux projets, ni au mode de permission.
#
# PowerShell 5.1 lit mal certains caractères : dans ce fichier, apostrophes droites,
# pas de guillemets courbes, pas de ligature.

& {
  $ErrorActionPreference = 'Continue'
  try { [Console]::OutputEncoding = [Text.Encoding]::UTF8 } catch { }
  $source = if ($env:STUDIO_DEV_SOURCE) { $env:STUDIO_DEV_SOURCE } else { 'RocmaDL/studio-dev' }

  # Une erreur arrête ce bloc sans fermer la fenêtre de la personne.
  function Arreter([string[]]$lignes) { throw ($lignes -join "`n") }
  function Existe([string]$nom) { [bool](Get-Command $nom -ErrorAction SilentlyContinue) }

  # Montre la sortie de Claude Code seulement si la commande échoue.
  function Faire([string[]]$arguments) {
    $sortie = & claude @arguments 2>&1 | Out-String
    if ($LASTEXITCODE -ne 0) {
      Write-Host $sortie
      Arreter "Cette commande a échoué : claude $($arguments -join ' ')", 'Tes réglages sont restés comme ils étaient avant cette commande.'
    }
  }

  $plugins = @('dev-complet')
  foreach ($pack in ("$env:STUDIO_DEV_PACKS" -split '[\s,]+' | Where-Object { $_ })) {
    if ($pack -notin 'jeux', 'atelier') { Arreter "Pack inconnu : $pack. Au choix : jeux, atelier." }
    $plugins += "dev-$pack"
  }

  if (-not (Existe 'git')) { Arreter 'Il manque Git.', 'Lance : winget install Git.Git', 'Puis ouvre une nouvelle fenêtre et relance.' }
  if (-not (Existe 'node')) { Arreter 'Il manque Node.', 'Lance : winget install OpenJS.NodeJS.LTS', 'Puis ouvre une nouvelle fenêtre et relance.' }
  $version = (& node -v) -replace '^v', ''
  if ([int]($version -split '\.')[0] -lt 20) { Arreter "Node $version est trop ancien : il faut la version 20 ou plus.", 'Lance : winget upgrade OpenJS.NodeJS.LTS', 'Puis ouvre une nouvelle fenêtre et relance.' }
  if (-not (Existe 'claude')) {
    Arreter "Il manque la commande 'claude'.", 'Installe Claude Code : https://code.claude.com/docs/fr/setup', 'Puis ouvre une nouvelle fenêtre et relance.',
      "Tu utilises seulement l'application ? Dans l'onglet Code, écris : /plugin install dev-complet --marketplace RocmaDL/studio-dev"
  }

  Write-Host 'Téléchargement du studio...'
  Faire @('plugin', 'marketplace', 'add', $source)
  Faire @('plugin', 'marketplace', 'update', 'studio-dev')
  foreach ($plugin in $plugins) {
    Faire @('plugin', 'install', "$plugin@studio-dev", '--scope', 'user')
    Write-Host "Installé : $plugin"
  }
  # 'install' ne renouvelle pas un plugin déjà présent : on met à jour tout ce qui vient du studio.
  $liste = & claude plugin list --json | Out-String
  if ($LASTEXITCODE -ne 0 -or -not $liste.Trim()) { Arreter "Le studio est installé, mais je n'ai pas pu vérifier sa version.", 'Pour la renouveler : claude plugin update dev@studio-dev' }
  $presents = $liste | ConvertFrom-Json
  foreach ($present in ($presents | Where-Object { $_.id -match '^dev[a-z-]*@studio-dev$' })) {
    Faire @('plugin', 'update', $present.id, '--scope', 'user')
  }

  $racine = $source
  if (-not (Test-Path $racine -PathType Container)) {
    $dossier = if ($env:CLAUDE_CONFIG_DIR) { $env:CLAUDE_CONFIG_DIR } else { Join-Path $HOME '.claude' }
    $racine = Join-Path $dossier 'plugins/marketplaces/studio-dev'
  }
  $regler = Join-Path $racine 'plugins/dev/skills/demarrer/scripts/regler.mjs'
  $estRegle = $false
  if (Test-Path $regler) { & node $regler --maj; $estRegle = $LASTEXITCODE -eq 0 }
  if (-not $estRegle) { Write-Host 'Les mises à jour se feront à la main : claude plugin marketplace update studio-dev' }

  Write-Host ''
  Write-Host "C'est prêt. Ferme Claude Code, rouvre-le dans un dossier de projet, puis dis : Aide-moi à démarrer."
}
