# Shared Configuration Setup Guide

This document explains how the shared configuration system works across all Garibaldi Systems projects.

## Overview

All projects now use shared configuration files located in `garibaldi_config/shared-configs/` to ensure consistency across the entire codebase. Each project has:

1. **Pre-commit hooks** - Automatically lint and format code before commits
2. **Commit message validation** - Enforces conventional commit format
3. **Shared ESLint configs** - Consistent linting rules
4. **Shared Prettier config** - Consistent code formatting
5. **Shared Commitlint config** - Consistent commit message standards

## Project-Specific Configurations

### garibaldi_config
- **ESLint:** Uses `eslint.base.js` (Node.js/TypeScript)
- **Type:** Node.js CLI tool

### garibaldi_business_site
- **ESLint:** Uses `eslint.react.js` (React/TypeScript)
- **Type:** React + Vite frontend

### garibaldi_login
- **ESLint:** Uses `eslint.base.js` (Node.js/TypeScript)
- **Type:** Express backend service

### garibaldi_portal
- **ESLint:** Uses `eslint.vue.js` (Vue 3/TypeScript)
- **Type:** Vue 3 + Vite frontend

### garibaldi_portal_backend
- **ESLint:** Uses `eslint.base.js` (Node.js/TypeScript)
- **Type:** Express backend service

## How It Works

### 1. Shared Configs Location
All shared configs are in:
```
garibaldi_config/shared-configs/
├── eslint.base.js      # Node.js/TypeScript base config
├── eslint.react.js     # React/TypeScript config
├── eslint.vue.js       # Vue 3/TypeScript config
├── .prettierrc.json    # Prettier formatting rules
└── commitlint.config.js # Conventional commits rules
```

### 2. Project Configuration Files
Each project has these files that reference the shared configs:

- `eslint.config.js` - Imports the appropriate shared ESLint config
- `.prettierrc.json` - Copy of shared Prettier config (for easier access)
- `commitlint.config.js` - Imports shared Commitlint config
- `.husky/pre-commit` - Runs lint-staged before commits
- `.husky/commit-msg` - Validates commit messages

### 3. Git Hooks Flow

**Pre-commit Hook:**
1. When you run `git commit`, Husky triggers the pre-commit hook
2. `lint-staged` runs on only the files you're committing
3. ESLint auto-fixes issues in JavaScript/TypeScript files
4. Prettier formats JSON, Markdown, and CSS files
5. If linting fails, the commit is blocked

**Commit-msg Hook:**
1. After you write your commit message, Husky triggers the commit-msg hook
2. Commitlint validates your message follows conventional commits format
3. If validation fails, the commit is blocked

## Activating Hooks

After cloning a project, run:

```bash
npm install
```

The `prepare` script in each project's `package.json` automatically sets up Husky hooks.

## Updating Shared Configs

To update shared configurations:

1. Edit the config file in `garibaldi_config/shared-configs/`
2. All projects will automatically use the updated config (since they import it)
3. For Prettier, you may need to copy the updated `.prettierrc.json` to each project

## Adding a New Project

To add git hooks to a new project:

1. **Copy configuration files:**
   ```bash
   # Choose the appropriate ESLint config
   cp ../garibaldi_config/shared-configs/eslint.base.js eslint.config.js
   # Or for React: eslint.react.js
   # Or for Vue: eslint.vue.js
   
   cp ../garibaldi_config/shared-configs/.prettierrc.json .prettierrc.json
   cp ../garibaldi_config/shared-configs/commitlint.config.js commitlint.config.js
   ```

2. **Update package.json:**
   - Add dev dependencies: `husky`, `lint-staged`, `@commitlint/cli`, `@commitlint/config-conventional`, `prettier`
   - Add ESLint dependencies if not present
   - Add `"prepare": "husky install"` to scripts
   - Add `lint-staged` configuration

3. **Create Husky hooks:**
   ```bash
   mkdir -p .husky
   # Create .husky/pre-commit and .husky/commit-msg (see existing projects for examples)
   ```

4. **Install dependencies:**
   ```bash
   npm install
   ```

## Troubleshooting

### Hooks not running
- Make sure you ran `npm install` (this sets up Husky)
- Check that `.husky` directory exists
- Verify hooks are executable: `ls -la .husky/`

### Import errors in ESLint config
- Make sure all required ESLint packages are installed
- Check that the path to shared configs is correct (relative to project root)

### Commitlint not working
- Ensure `@commitlint/cli` and `@commitlint/config-conventional` are installed
- Check that `commitlint.config.js` exists and imports the shared config correctly

## Benefits

✅ **Consistency** - All projects use the same linting and formatting rules
✅ **Quality** - Code is automatically checked before commits
✅ **Standards** - Commit messages follow conventional commits format
✅ **Maintainability** - Update rules in one place, affects all projects
✅ **Developer Experience** - Auto-fixing saves time and prevents style debates
