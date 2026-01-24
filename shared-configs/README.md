# Shared Configuration Files

This directory contains shared configuration files for all Garibaldi Systems projects.

## Usage

Each project should reference these shared configs by copying or symlinking them, or by importing them directly.

### For projects in the same parent directory:

```javascript
// eslint.config.js
import baseConfig from '../garibaldi_config/shared-configs/eslint.base.js';
export default baseConfig;
```

### For Prettier:

Copy `.prettierrc.json` to your project root, or reference it:

```json
{
  "extends": "../garibaldi_config/shared-configs/.prettierrc.json"
}
```

### For Commitlint:

Copy `commitlint.config.js` to your project root, or reference it:

```javascript
// commitlint.config.js
import sharedConfig from '../garibaldi_config/shared-configs/commitlint.config.js';
export default sharedConfig;
```

## Available Configs

- **eslint.base.js** - Base config for Node.js/TypeScript projects
- **eslint.react.js** - Config for React/TypeScript projects
- **eslint.vue.js** - Config for Vue 3/TypeScript projects
- **.prettierrc.json** - Prettier formatting rules
- **commitlint.config.js** - Conventional commits validation
