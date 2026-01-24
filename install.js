#!/usr/bin/env node

import { execSync, spawn } from 'child_process';
import { existsSync, mkdirSync, rmSync } from 'fs';
import { join, dirname, resolve } from 'path';
import { fileURLToPath } from 'url';
import chalk from 'chalk';
import inquirer from 'inquirer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Configuration
const PROJECTS = [
  { name: 'garibaldi_business_site', required: true },
  { name: 'garibaldi_login', required: true },
  { name: 'garibaldi_portal', required: true },
  { name: 'garibaldi_portal_backend', required: true },
];

const GARIBALDI_FOLDER = 'garibaldi';

// Colors for output
const log = {
  info: (msg) => console.log(chalk.blue('ℹ'), msg),
  success: (msg) => console.log(chalk.green('✓'), msg),
  error: (msg) => console.log(chalk.red('✗'), msg),
  warning: (msg) => console.log(chalk.yellow('⚠'), msg),
  step: (msg) => console.log(chalk.cyan('→'), msg),
};

/**
 * Check if git is installed and accessible
 */
function checkGitInstalled() {
  try {
    execSync('git --version', { stdio: 'ignore' });
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * Check if a directory exists and is a git repository
 */
function isGitRepo(path) {
  return existsSync(join(path, '.git'));
}

/**
 * Get the parent directory (garibaldi_systems)
 */
function getParentDirectory() {
  const currentDir = resolve(__dirname);
  const parentDir = dirname(currentDir);
  return parentDir;
}

/**
 * Get the target directory for cloning projects
 */
function getTargetDirectory() {
  const parentDir = getParentDirectory();
  return join(parentDir, GARIBALDI_FOLDER);
}

/**
 * Prompt user for repository URL
 */
async function getRepositoryUrl(projectName) {
  const { url } = await inquirer.prompt([
    {
      type: 'input',
      name: 'url',
      message: `Enter the repository URL for ${chalk.cyan(projectName)}:`,
      default: `git@github.com:garibaldi_systems/${projectName}.git`,
      validate: (input) => {
        if (!input || input.trim() === '') {
          return 'Repository URL cannot be empty';
        }
        if (!input.includes('://') && !input.includes('@')) {
          return 'Please enter a valid git URL (e.g., git@github.com:user/repo.git or https://github.com/user/repo.git)';
        }
        return true;
      },
    },
  ]);
  return url.trim();
}

/**
 * Clone a repository with error handling
 */
async function cloneRepository(projectName, repoUrl, targetDir) {
  const projectPath = join(targetDir, projectName);

  // Check if already exists
  if (existsSync(projectPath)) {
    if (isGitRepo(projectPath)) {
      log.warning(`${projectName} already exists and is a git repository. Skipping...`);
      return { success: true, skipped: true };
    } else {
      log.warning(`${projectName} exists but is not a git repository.`);
      const { overwrite } = await inquirer.prompt([
        {
          type: 'confirm',
          name: 'overwrite',
          message: `Do you want to remove ${projectName} and clone it?`,
          default: false,
        },
      ]);
      if (!overwrite) {
        return { success: false, skipped: true, reason: 'User cancelled' };
      }
      // Remove the existing directory
      try {
        log.step(`Removing existing ${projectName} directory...`);
        rmSync(projectPath, { recursive: true, force: true });
        log.success(`Removed ${projectName} directory`);
      } catch (error) {
        log.error(`Failed to remove directory: ${error.message}`);
        log.info('Please manually remove the directory and try again.');
        return { success: false, skipped: true, reason: 'Failed to remove existing directory' };
      }
    }
  }

  log.step(`Cloning ${projectName}...`);

  return new Promise((resolve) => {
    const gitProcess = spawn('git', ['clone', repoUrl, projectPath], {
      stdio: 'pipe',
      shell: true,
    });

    let stdout = '';
    let stderr = '';

    gitProcess.stdout.on('data', (data) => {
      stdout += data.toString();
    });

    gitProcess.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    gitProcess.on('close', (code) => {
      if (code === 0) {
        log.success(`${projectName} cloned successfully`);
        resolve({ success: true, skipped: false });
      } else {
        // Parse common error messages
        const errorMsg = stderr.toLowerCase();
        let reason = 'Unknown error';

        if (errorMsg.includes('permission denied') || errorMsg.includes('publickey')) {
          reason = 'SSH key not configured or access denied';
          log.error(`${projectName}: ${reason}`);
          log.info('Make sure your SSH key is added to your GitHub account');
          log.info('Or use HTTPS URL with personal access token');
        } else if (errorMsg.includes('repository not found') || errorMsg.includes('does not exist')) {
          reason = 'Repository not found or access denied';
          log.error(`${projectName}: ${reason}`);
          log.info('Check that the repository exists and you have access to it');
        } else if (errorMsg.includes('could not resolve hostname')) {
          reason = 'Network error - could not reach repository';
          log.error(`${projectName}: ${reason}`);
        } else {
          log.error(`${projectName}: Clone failed with code ${code}`);
          if (stderr) {
            log.error(`Error: ${stderr.trim()}`);
          }
        }

        resolve({ success: false, skipped: false, reason, code });
      }
    });

    gitProcess.on('error', (error) => {
      log.error(`${projectName}: Failed to start git process - ${error.message}`);
      resolve({ success: false, skipped: false, reason: error.message });
    });
  });
}

/**
 * Main installation function
 */
async function install() {
  console.log(chalk.bold.cyan('\n🚀 Garibaldi Systems Installer\n'));

  // Check git installation
  if (!checkGitInstalled()) {
    log.error('Git is not installed or not in PATH');
    log.info('Please install Git from https://git-scm.com/');
    process.exit(1);
  }
  log.success('Git is installed');

  // Get target directory
  const targetDir = getTargetDirectory();
  log.info(`Target directory: ${targetDir}`);

  // Create target directory if it doesn't exist
  if (!existsSync(targetDir)) {
    log.step(`Creating ${GARIBALDI_FOLDER} directory...`);
    try {
      mkdirSync(targetDir, { recursive: true });
      log.success(`Created ${GARIBALDI_FOLDER} directory`);
    } catch (error) {
      log.error(`Failed to create directory: ${error.message}`);
      process.exit(1);
    }
  } else {
    log.info(`${GARIBALDI_FOLDER} directory already exists`);
  }

  // Ask if user wants to configure all repos at once or individually
  const { configureMode } = await inquirer.prompt([
    {
      type: 'list',
      name: 'configureMode',
      message: 'How would you like to configure repository URLs?',
      choices: [
        { name: 'Use default pattern (git@github.com:garibaldi_systems/{project}.git)', value: 'default' },
        { name: 'Configure each repository individually', value: 'individual' },
      ],
    },
  ]);

  let baseUrl = null;
  if (configureMode === 'default') {
    const { useDefault } = await inquirer.prompt([
      {
        type: 'input',
        name: 'useDefault',
        message: 'Enter base repository URL pattern (use {project} as placeholder):',
        default: 'git@github.com:garibaldi_systems/{project}.git',
        validate: (input) => {
          if (!input || !input.includes('{project}')) {
            return 'URL must contain {project} placeholder';
          }
          return true;
        },
      },
    ]);
    baseUrl = useDefault.trim();
  }

  // Clone each project
  const results = [];
  for (const project of PROJECTS) {
    console.log(); // Empty line for readability

    let repoUrl;
    if (baseUrl) {
      repoUrl = baseUrl.replace('{project}', project.name);
    } else {
      repoUrl = await getRepositoryUrl(project.name);
    }

    const result = await cloneRepository(project.name, repoUrl, targetDir);
    results.push({ ...project, ...result, url: repoUrl });

    // If required project failed and wasn't skipped, ask if user wants to continue
    if (!result.success && !result.skipped && project.required) {
      const { continueAnyway } = await inquirer.prompt([
        {
          type: 'confirm',
          name: 'continueAnyway',
          message: `${project.name} is required but failed to clone. Continue with other projects?`,
          default: false,
        },
      ]);

      if (!continueAnyway) {
        log.warning('Installation cancelled by user');
        break;
      }
    }
  }

  // Summary
  console.log(chalk.bold.cyan('\n📊 Installation Summary\n'));
  const successful = results.filter((r) => r.success);
  const failed = results.filter((r) => !r.success && !r.skipped);
  const skipped = results.filter((r) => r.skipped);

  if (successful.length > 0) {
    log.success(`Successfully installed: ${successful.length} project(s)`);
    successful.forEach((r) => {
      console.log(`   ${chalk.green('✓')} ${r.name}`);
    });
  }

  if (skipped.length > 0) {
    log.warning(`Skipped: ${skipped.length} project(s)`);
    skipped.forEach((r) => {
      console.log(`   ${chalk.yellow('⚠')} ${r.name} - ${r.reason || 'Already exists'}`);
    });
  }

  if (failed.length > 0) {
    log.error(`Failed: ${failed.length} project(s)`);
    failed.forEach((r) => {
      console.log(`   ${chalk.red('✗')} ${r.name} - ${r.reason || 'Unknown error'}`);
    });
    console.log();
    log.info('You can run this installer again to retry failed installations');
  }

  console.log();
  log.info(`All projects are located in: ${chalk.cyan(targetDir)}`);
  log.info('Next steps:');
  console.log(`   1. Navigate to ${chalk.cyan('garibaldi_config')}`);
  console.log(`   2. Copy ${chalk.cyan('.env.example')} to ${chalk.cyan('.env')} and configure it`);
  console.log(`   3. Run ${chalk.cyan('docker-compose up')} to start all services\n`);
}

// Run installer
install().catch((error) => {
  log.error(`Unexpected error: ${error.message}`);
  console.error(error);
  process.exit(1);
});
