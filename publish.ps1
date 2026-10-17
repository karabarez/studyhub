$ErrorActionPreference = 'Stop'
$repoName = 'biology-9700-study-hub'

function Require-Command([string]$name) {
    if (-not (Get-Command $name -ErrorAction SilentlyContinue)) {
        throw "Required command '$name' is not installed. Install Git and GitHub CLI (gh), then reopen PowerShell."
    }
}

Require-Command 'git'
Require-Command 'gh'

Write-Host 'Checking GitHub CLI authentication...'
& gh auth status
if ($LASTEXITCODE -ne 0) {
    throw "Sign in first by running: gh auth login"
}

if (-not (Test-Path '.git')) {
    & git init -b main
    if ($LASTEXITCODE -ne 0) { throw 'Could not initialise the local Git repository.' }
}

# Set a local commit identity only if this repo has none configured.
$userName = (& git config user.name) 2>$null
$userEmail = (& git config user.email) 2>$null
if (-not $userName) {
    $userName = Read-Host 'Name to use for this repository commit'
    & git config user.name $userName
}
if (-not $userEmail) {
    $userEmail = Read-Host 'Email to use for this repository commit'
    & git config user.email $userEmail
}

& git add .
if ($LASTEXITCODE -ne 0) { throw 'Could not stage the website files.' }

$head = (& git rev-parse --verify HEAD) 2>$null
if (-not $head) {
    & git commit -m 'Add AS Biology 9700 Study Hub'
    if ($LASTEXITCODE -ne 0) { throw 'Could not create the initial commit.' }
} else {
    & git commit -m 'Update AS Biology 9700 Study Hub'
    # Exit code 1 means there was nothing new to commit; continue in that case.
}

Write-Host "Creating public GitHub repository '$repoName' and pushing the site..."
& gh repo create $repoName --public --source . --remote origin --push
if ($LASTEXITCODE -ne 0) {
    throw "Repository creation or push failed. Check whether '$repoName' already exists in your GitHub account and review the message above."
}

$owner = (& gh api user --jq .login).Trim()
$pagesPath = "repos/$owner/$repoName/pages"
Write-Host 'Enabling GitHub Pages using GitHub Actions...'
& gh api --method POST $pagesPath -f build_type=workflow 2>$null | Out-Null
if ($LASTEXITCODE -ne 0) {
    # Pages may already be configured; verify before reporting a failure.
    & gh api $pagesPath --jq .build_type 2>$null | Out-Null
    if ($LASTEXITCODE -ne 0) {
        Write-Warning 'The repository and files were pushed, but Pages could not be enabled automatically. Open Settings > Pages and choose GitHub Actions as the deployment source.'
    }
}

Write-Host ''
Write-Host 'Done. GitHub Pages deployment should start from the committed workflow.'
Write-Host "Repository: https://github.com/$owner/$repoName"
Write-Host "Expected site URL: https://$owner.github.io/$repoName/"
Write-Host 'If the site does not load immediately, open the repository Actions tab and wait for the Pages workflow to pass.'
