# ============================================
# GITHUB SETUP SCRIPT
# Claude Code Desktop - ZEN AI Co
# ============================================

Write-Host ""
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "  GitHub Repository Setup" -ForegroundColor Cyan
Write-Host "  Claude Code Desktop" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

$repoName = "claude-code-desktop"
$repoDescription = "AI-powered desktop assistant with full system access, GitHub integration, and web browsing. Built by ZEN AI Co."

# Check git config
$gitUser = git config user.name 2>$null
$gitEmail = git config user.email 2>$null

if (-not $gitUser -or -not $gitEmail) {
    Write-Host "Git user configuration needed:" -ForegroundColor Yellow
    Write-Host ""
    
    if (-not $gitUser) {
        $gitUser = Read-Host "  Your name"
        git config user.name $gitUser
    }
    
    if (-not $gitEmail) {
        $gitEmail = Read-Host "  Your email"
        git config user.email $gitEmail
    }
    
    Write-Host ""
    Write-Host "✓ Git configured" -ForegroundColor Green
    Write-Host ""
}

# Create initial commit if needed
$hasCommits = git rev-parse --verify HEAD 2>$null

if (-not $hasCommits) {
    Write-Host "Creating initial commit..." -ForegroundColor Cyan
    git add .
    git commit -m "Initial commit: Claude Code Desktop - AI-powered desktop assistant by ZEN AI Co"
    Write-Host "✓ Initial commit created" -ForegroundColor Green
    Write-Host ""
}

Write-Host "Repository Details:" -ForegroundColor Yellow
Write-Host "  Name: $repoName"
Write-Host "  Description: $repoDescription"
Write-Host ""

# Check if remote already exists
$remoteExists = git remote get-url origin 2>$null

if ($remoteExists) {
    Write-Host "Remote 'origin' already exists: $remoteExists" -ForegroundColor Yellow
    $overwrite = Read-Host "Do you want to update it? (y/n)"
    if ($overwrite -ne "y") {
        Write-Host "Cancelled." -ForegroundColor Red
        exit
    }
    git remote remove origin
}

Write-Host ""
Write-Host "Enter your GitHub username or organization:" -ForegroundColor Yellow
$githubUser = Read-Host "  GitHub username/org"

Write-Host ""
Write-Host "Creating repository on GitHub..." -ForegroundColor Cyan
Write-Host ""
Write-Host "=== MANUAL STEPS ===" -ForegroundColor Yellow
Write-Host ""
Write-Host "1. Go to: https://github.com/new" -ForegroundColor White
Write-Host ""
Write-Host "2. Fill in:" -ForegroundColor White
Write-Host "   • Repository name: $repoName" -ForegroundColor Cyan
Write-Host "   • Description: $repoDescription" -ForegroundColor Cyan
Write-Host "   • Visibility: Public (recommended) or Private" -ForegroundColor Cyan
Write-Host "   • DO NOT check: Add README, .gitignore, or license" -ForegroundColor Yellow
Write-Host ""
Write-Host "3. Click 'Create repository'" -ForegroundColor White
Write-Host ""

$ready = Read-Host "Have you created the repository on GitHub? (y/n)"

if ($ready -eq "y") {
    Write-Host ""
    Write-Host "Adding remote and pushing..." -ForegroundColor Cyan
    Write-Host ""
    
    git remote add origin "https://github.com/$githubUser/$repoName.git" 2>$null
    if ($LASTEXITCODE -ne 0) {
        git remote set-url origin "https://github.com/$githubUser/$repoName.git"
    }
    
    git branch -M main 2>$null
    
    Write-Host "Pushing to GitHub..." -ForegroundColor Cyan
    Write-Host "(You may be prompted for GitHub credentials)" -ForegroundColor Yellow
    Write-Host ""
    
    git push -u origin main
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host ""
        Write-Host "✓✓✓ SUCCESS! ✓✓✓" -ForegroundColor Green
        Write-Host ""
        Write-Host "Repository is now on GitHub:" -ForegroundColor Green
        Write-Host "  https://github.com/$githubUser/$repoName" -ForegroundColor Cyan
        Write-Host ""
    } else {
        Write-Host ""
        Write-Host "⚠ Push failed. Try these:" -ForegroundColor Yellow
        Write-Host ""
        Write-Host "Option 1: Use Personal Access Token" -ForegroundColor White
        Write-Host "  1. Go to: https://github.com/settings/tokens" -ForegroundColor Cyan
        Write-Host "  2. Generate new token (classic)" -ForegroundColor Cyan
        Write-Host "  3. Use token as password when pushing" -ForegroundColor Cyan
        Write-Host ""
        Write-Host "Option 2: Use SSH (if configured)" -ForegroundColor White
        Write-Host "  git remote set-url origin git@github.com:$githubUser/$repoName.git" -ForegroundColor Cyan
        Write-Host "  git push -u origin main" -ForegroundColor Cyan
        Write-Host ""
        Write-Host "Option 3: Manual commands" -ForegroundColor White
        Write-Host "  git remote add origin https://github.com/$githubUser/$repoName.git" -ForegroundColor Cyan
        Write-Host "  git branch -M main" -ForegroundColor Cyan
        Write-Host "  git push -u origin main" -ForegroundColor Cyan
        Write-Host ""
    }
} else {
    Write-Host ""
    Write-Host "After creating the repo, run:" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "  .\setup-github.ps1" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Or run these commands manually:" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "  git remote add origin https://github.com/$githubUser/$repoName.git" -ForegroundColor Cyan
    Write-Host "  git branch -M main" -ForegroundColor Cyan
    Write-Host "  git push -u origin main" -ForegroundColor Cyan
    Write-Host ""
}

Write-Host ""
