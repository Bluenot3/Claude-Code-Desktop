# Quick GitHub Push Script
# Just create the repo on GitHub, then run this with your username

param(
    [Parameter(Mandatory=$true)]
    [string]$GitHubUser
)

$repoName = "claude-code-desktop"
$repoUrl = "https://github.com/$GitHubUser/$repoName.git"

Write-Host ""
Write-Host "Pushing to GitHub..." -ForegroundColor Cyan
Write-Host "Repository: $repoUrl" -ForegroundColor Yellow
Write-Host ""

# Remove existing remote if it exists
git remote remove origin 2>$null

# Add remote
git remote add origin $repoUrl

# Set branch to main
git branch -M main 2>$null

# Push
Write-Host "Pushing code..." -ForegroundColor Cyan
Write-Host "(You'll be prompted for GitHub credentials)" -ForegroundColor Yellow
Write-Host ""

git push -u origin main

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "✓ SUCCESS! Code is now on GitHub" -ForegroundColor Green
    Write-Host "Repository: $repoUrl" -ForegroundColor Cyan
} else {
    Write-Host ""
    Write-Host "⚠ Push failed. You need to:" -ForegroundColor Yellow
    Write-Host "1. Create the repo at: https://github.com/new" -ForegroundColor White
    Write-Host "   Name: $repoName" -ForegroundColor White
    Write-Host "   DO NOT initialize with README/gitignore" -ForegroundColor Yellow
    Write-Host "2. Use a Personal Access Token (not password)" -ForegroundColor White
    Write-Host "   Get one at: https://github.com/settings/tokens" -ForegroundColor Cyan
    Write-Host "3. Run this script again" -ForegroundColor White
}

Write-Host ""


