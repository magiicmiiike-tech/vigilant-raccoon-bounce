Write-Host "This repository is developed and tested primarily in WSL/Ubuntu or Git Bash on Windows."
Write-Host "If you're on native Windows PowerShell, please open WSL and run './dev-environment/check_env.sh' for a consistent environment."

# Basic checks
try {
    $node = node --version
    Write-Host "Node: $node"
} catch {
    Write-Host "Node: not found"
}

try {
    $pnpm = pnpm --version
    Write-Host "pnpm: $pnpm"
} catch {
    Write-Host "pnpm: not found"
}

try {
    $python = python --version
    Write-Host "Python: $python"
} catch {
    Write-Host "Python: not found"
}

Write-Host "For full setup instructions see docs/SETUP.md"
