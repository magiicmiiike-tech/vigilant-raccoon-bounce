#!/usr/bin/env bash
set -euo pipefail

echo "Checking dev environment..."

# OS detection
if grep -qi microsoft /proc/version 2>/dev/null; then
  echo "Running inside WSL"
elif [ "$(uname -s)" = "Linux" ]; then
  echo "Running on Linux"
else
  echo "Warning: It looks like you are not running Linux/WSL. For best results use WSL (Ubuntu) or Git Bash on Windows."
fi

# Check tools
echo "Node: $(node --version 2>/dev/null || echo 'not found')"
echo "pnpm: $(pnpm --version 2>/dev/null || echo 'not found')"
echo "Python: $(python --version 2>/dev/null || python3 --version 2>/dev/null || echo 'not found')"
echo "pip: $(pip --version 2>/dev/null || pip3 --version 2>/dev/null || echo 'not found')"

echo "If any tools are missing, follow docs/SETUP.md for installation instructions."
