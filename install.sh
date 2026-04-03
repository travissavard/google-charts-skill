#!/usr/bin/env bash
# install.sh — Install the Google Charts skill into a Copilot CLI project.
set -euo pipefail

REPO_URL="https://github.com/YOUR_USERNAME/google-charts-skill"
BRANCH="main"

echo "🎨 Installing Google Charts skill for Copilot CLI..."

# Ensure we're in a project directory
if [ ! -d ".github" ]; then
  mkdir -p .github
fi

# Create temp directory
TMPDIR=$(mktemp -d)
trap "rm -rf $TMPDIR" EXIT

# Clone
echo "  → Downloading skill files..."
git clone --depth 1 --branch "$BRANCH" "$REPO_URL" "$TMPDIR/google-charts-skill" 2>/dev/null

# Copy skill
echo "  → Installing skill to .github/skills/google-charts/"
mkdir -p .github/skills
cp -r "$TMPDIR/google-charts-skill/.github/skills/google-charts" .github/skills/google-charts

# Copy generator
echo "  → Installing generator to tools/google-charts-local/"
mkdir -p tools
cp -r "$TMPDIR/google-charts-skill/tools/google-charts-local" tools/google-charts-local

# Merge copilot instructions
if [ -f ".github/copilot-instructions.md" ]; then
  if ! grep -q "google-charts" .github/copilot-instructions.md 2>/dev/null; then
    echo "" >> .github/copilot-instructions.md
    cat "$TMPDIR/google-charts-skill/.github/copilot-instructions.md" >> .github/copilot-instructions.md
    echo "  → Appended charting instructions to .github/copilot-instructions.md"
  else
    echo "  → Charting instructions already present in .github/copilot-instructions.md"
  fi
else
  cp "$TMPDIR/google-charts-skill/.github/copilot-instructions.md" .github/copilot-instructions.md
  echo "  → Created .github/copilot-instructions.md"
fi

echo ""
echo "✅ Google Charts skill installed!"
echo ""
echo "Next steps:"
echo "  1. Start Copilot CLI:  copilot"
echo "  2. Reload skills:      /skills reload"
echo "  3. Verify:             /skills list"
echo "  4. Try it:             'Create a pie chart from my data'"
echo ""
