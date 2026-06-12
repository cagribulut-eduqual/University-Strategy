#!/bin/bash
# University Strategy OS — Local Setup Script
# Run: bash setup.sh

set -e

echo "🚀 University Strategy OS — Local Setup"
echo "========================================"
echo ""

# ── 1. Check prerequisites ────────────────────────────────────────────────────

echo "📋 Checking prerequisites..."

if ! command -v node &>/dev/null; then
  echo "❌ Node.js not found. Install Node.js 20+ from https://nodejs.org"
  exit 1
fi

NODE_VERSION=$(node -v | cut -d'.' -f1 | sed 's/v//')
if [ "$NODE_VERSION" -lt 20 ]; then
  echo "❌ Node.js 20+ required. Current: $(node -v)"
  exit 1
fi

echo "✅ Node.js $(node -v)"

if ! command -v git &>/dev/null; then
  echo "❌ Git not found. Install from https://git-scm.com"
  exit 1
fi

echo "✅ Git $(git --version)"
echo ""

# ── 2. Install dependencies ───────────────────────────────────────────────────

echo "📦 Installing npm dependencies..."
npm install
echo "✅ Dependencies installed"
echo ""

# ── 3. Configure environment ──────────────────────────────────────────────────

if [ ! -f .env.local ]; then
  echo "⚙️  Creating .env.local from .env.example..."
  cp .env.example .env.local
  echo ""
  echo "📝 Please fill in your credentials in .env.local:"
  echo "   - NEXT_PUBLIC_SUPABASE_URL"
  echo "   - NEXT_PUBLIC_SUPABASE_ANON_KEY"
  echo "   - DATABASE_URL"
  echo "   - ANTHROPIC_API_KEY"
  echo ""
  read -p "Press Enter once you've added your credentials..."
else
  echo "✅ .env.local already exists"
fi
echo ""

# ── 4. Database setup ─────────────────────────────────────────────────────────

echo "🗄️  Setting up database..."

if ! grep -q "DATABASE_URL=" .env.local || grep -q "DATABASE_URL=$" .env.local; then
  echo "⚠️  DATABASE_URL not set in .env.local — skipping migrations"
  echo "   Run 'npm run db:migrate' after setting DATABASE_URL"
else
  echo "Running Drizzle migrations..."
  npm run db:migrate
  echo "✅ Database migrations complete"
fi
echo ""

# ── 5. Done ───────────────────────────────────────────────────────────────────

echo "========================================"
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "  npm run dev          → Start development server (http://localhost:3000)"
echo "  npm run db:studio    → Open Drizzle Studio (http://localhost:4983)"
echo "  npm run lint         → Run ESLint"
echo "  npm run typecheck    → Run TypeScript check"
echo ""
echo "See README.md and GITHUB_SETUP.md for full documentation."
