# Garibaldi Systems Configuration

This repository contains the configuration and installation tool for the entire Garibaldi Systems project suite, as well as shared linting and formatting configurations for all projects.

## Quick Start

### Prerequisites

- **Git** - Make sure Git is installed and accessible from your command line
  - Check with: `git --version`
  - Download from: https://git-scm.com/
- **Node.js** (v18 or higher) - Required for the installer
  - Check with: `node --version`
  - Download from: https://nodejs.org/

### Installation

1. **Clone this repository:**

   ```bash
   git clone <garibaldi_config_repo_url>
   cd garibaldi_config
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Run the installer:**

   ```bash
   npm run install
   ```

   Or directly:

   ```bash
   node install.js
   ```

4. **Follow the prompts:**
   - The installer will ask you for repository URLs for each project
   - You can use a default pattern (e.g., `git@github.com:aashack/{project}.git`)
   - Or configure each repository individually
   - The installer will clone all projects into a `garibaldi` folder in the parent directory

## What Gets Installed

The installer will clone the following projects into `../garibaldi/`:

- `garibaldi_business_site` - Business website frontend
- `garibaldi_login` - Authentication service
- `garibaldi_portal` - Portal frontend
- `garibaldi_portal_backend` - Portal backend API

## Error Handling

The installer handles common errors gracefully:

### SSH Key Not Configured

If you see "SSH key not configured or access denied":

- Make sure your SSH key is added to your GitHub account
- Or use HTTPS URLs instead of SSH URLs
- For HTTPS, you may need a Personal Access Token

### Repository Not Found

If you see "Repository not found or access denied":

- Verify the repository exists
- Check that you have access to the repository
- Ensure the repository URL is correct

### Network Issues

If you see "Network error - could not reach repository":

- Check your internet connection
- Verify the repository URL is correct
- Try using HTTPS instead of SSH (or vice versa)

### Already Exists

If a project already exists:

- The installer will skip it if it's already a git repository
- You'll be prompted if the directory exists but isn't a git repository

## Project Structure

After installation, your directory structure will look like:

```
garibaldi_systems/
├── garibaldi_config/          # This repository
│   ├── install.js
│   ├── package.json
│   ├── docker-compose.yml
│   └── ...
└── garibaldi/                 # All cloned projects
    ├── garibaldi_business_site/
    ├── garibaldi_login/
    ├── garibaldi_portal/
    └── garibaldi_portal_backend/
```

## Next Steps

After installation:

1. **Configure environment variables:**

   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

2. **Start all services:**

   ```bash
   docker-compose up
   ```

3. **Or start services individually:**
   ```bash
   docker-compose up postgres redis  # Infrastructure
   docker-compose up garibaldi_login # Auth service
   # etc.
   ```

## Troubleshooting

### Git is not recognized

- Make sure Git is installed and added to your PATH
- Restart your terminal after installing Git
- On Windows, Git is usually installed with Git Bash

### Permission denied errors

- **For SSH:** Ensure your SSH key is added to `~/.ssh/id_rsa` (or `~/.ssh/id_ed25519`)
- **For HTTPS:** Use a Personal Access Token instead of your password
- Check GitHub documentation for setting up authentication

### Node.js version issues

- The installer requires Node.js v18 or higher
- Use `nvm` (Node Version Manager) to switch versions if needed

### Installation partially failed

- You can run the installer again - it will skip successfully cloned projects
- Failed projects will be retried
- Check the error messages for specific issues

## Shared Configuration

This repository contains shared configuration files for all Garibaldi Systems projects in the `shared-configs/` directory:

- **ESLint Configs:**
  - `eslint.base.js` - Base config for Node.js/TypeScript projects
  - `eslint.react.js` - Config for React/TypeScript projects
  - `eslint.vue.js` - Config for Vue 3/TypeScript projects

- **Prettier Config:** `.prettierrc.json` - Consistent code formatting
- **Commitlint Config:** `commitlint.config.js` - Conventional commits validation

All projects reference these shared configs to maintain consistency across the codebase.

## Development

### Pre-commit Hooks

This project uses pre-commit hooks to ensure code quality:

- **Linting**: ESLint automatically checks and fixes code style issues before commits
- **Conventional Commits**: Commitlint validates commit messages follow the conventional commit format

#### Commit Message Format

Commit messages must follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

```
<type>(<scope>): <subject>

[optional body]

[optional footer(s)]
```

**Types:**

- `feat`: A new feature
- `fix`: A bug fix
- `docs`: Documentation only changes
- `style`: Code style changes (formatting, missing semi colons, etc.)
- `refactor`: Code refactoring
- `perf`: Performance improvements
- `test`: Adding or updating tests
- `build`: Build system or dependency changes
- `ci`: CI configuration changes
- `chore`: Other changes that don't modify src or test files
- `revert`: Reverts a previous commit

**Examples:**

```bash
feat: add support for custom repository URLs
fix(installer): handle SSH key errors gracefully
docs: update installation instructions
refactor: simplify error handling logic
```

#### Setting Up Hooks

After cloning and installing dependencies, Husky will automatically set up the git hooks:

```bash
npm install
```

The `prepare` script in `package.json` will initialize Husky automatically.

#### Manual Hook Setup

If hooks aren't working, you can manually initialize Husky:

```bash
npx husky install
```

#### Bypassing Hooks (Not Recommended)

If you need to bypass hooks in an emergency (not recommended):

```bash
git commit --no-verify -m "your message"
```

### Modifying the Installer

1. Edit `install.js`
2. Test with: `node install.js`
3. The installer uses:
   - `chalk` for colored terminal output
   - `inquirer` for interactive prompts
   - Node.js built-in modules for file system and process management

### Linting

Run linting manually:

```bash
npm run lint        # Check for linting errors
npm run lint:fix    # Auto-fix linting errors
```

## License

ISC
