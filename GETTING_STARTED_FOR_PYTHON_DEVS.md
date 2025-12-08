# Getting Started with Angular - For Python Developers

## Welcome! 🐍 → 🅰️

This guide is tailored for developers familiar with Python/conda who are new to Angular. I'll draw parallels to help you understand the JavaScript/TypeScript ecosystem.

---

## Quick Comparison: Python vs Angular Stack

| Concept | Python/Conda | Angular/Node.js |
|---------|--------------|-----------------|
| **Runtime** | Python interpreter | Node.js (JavaScript runtime) |
| **Package Manager** | conda / pip | npm / yarn |
| **Environment File** | `environment.yml` | `package.json` |
| **Dependencies** | `requirements.txt` | `package.json` + `package-lock.json` |
| **Virtual Env** | `conda env` | `node_modules/` folder |
| **Activate Env** | `conda activate myenv` | Just `cd` to project (auto-uses local node_modules) |
| **Install Packages** | `conda install` / `pip install` | `npm install` |
| **Run App** | `python app.py` | `ng serve` or `npm start` |
| **Type System** | Python (dynamic, optional typing) | TypeScript (static typing, mandatory) |

---

## Step 1: Install Node.js (Like Installing Python)

Node.js is to JavaScript what Python is to `.py` files - it's the runtime that executes JavaScript code.

### macOS Installation (Recommended: Using Homebrew)

```bash
# If you don't have Homebrew, install it first:
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install Node.js (includes npm automatically)
brew install node

# Verify installation
node --version    # Should show v18.x.x or higher
npm --version     # Should show v9.x.x or higher
```

### Alternative: Using Official Installer
Download from: https://nodejs.org/
- Choose the **LTS (Long Term Support)** version
- Run the installer
- Follow the prompts

### What Just Happened?
- **Node.js** = JavaScript runtime (like Python interpreter)
- **npm** = Node Package Manager (like pip/conda)
- Both are now available globally on your system

---

## Step 2: Install Angular CLI (Like Installing a Python Framework)

The Angular CLI is like installing Flask or Django - it's a command-line tool for creating and managing Angular projects.

```bash
# Install Angular CLI globally (similar to: pip install flask)
npm install -g @angular/cli

# Verify installation
ng version

# You should see something like:
# Angular CLI: 17.x.x
# Node: 18.x.x
# Package Manager: npm 9.x.x
```

### What is `-g`?
- `-g` = global installation (available system-wide)
- Similar to conda installing to base environment
- Non-global packages go in project's `node_modules/` (like a virtual env)

---

## Step 3: Navigate to Your Project

```bash
cd /Users/bsaldana/Documents/git_repos/stop-ad-v2
```

---

## Step 4: Install Project Dependencies

This is like creating a conda environment and installing requirements.

```bash
# In Python/conda, you'd do:
# conda env create -f environment.yml
# conda activate myenv

# In Angular/npm, you do:
npm install

# This reads package.json and installs all dependencies to node_modules/
```

### What's Happening?
- Reads `package.json` (like `requirements.txt`)
- Downloads all packages to `node_modules/` folder (like conda env)
- Creates `package-lock.json` (locks exact versions, like `conda env export`)

**Expected Output:**
```
added 1200+ packages in 45s
```
(Yes, JavaScript projects have MANY dependencies - this is normal!)

### If You Don't Have package.json Yet

I'll create one for you with all required dependencies:

```bash
# Initialize a new Angular project (you'll do this in the project root)
# Since you already have some files, we'll create package.json manually
```

---

## Step 5: Understanding the Project Structure

```
stop-ad-v2/
├── node_modules/          # Like conda env site-packages (DON'T commit to git)
├── src/                   # Your source code (like your Python modules)
│   ├── app/              # Main application code
│   │   ├── components/   # UI components (like Flask views/templates)
│   │   ├── models/       # TypeScript interfaces (like Python dataclasses)
│   │   ├── services/     # Business logic (like Python services/utilities)
│   │   └── app.module.ts # App configuration (like Flask app factory)
│   ├── environments/     # Config files (like dev/prod settings)
│   └── index.html        # Entry point HTML
├── package.json          # Dependencies (like requirements.txt)
├── package-lock.json     # Locked versions (like conda env export)
├── tsconfig.json         # TypeScript config (like setup.py/pyproject.toml)
└── angular.json          # Angular CLI config (like setup.cfg)
```

---

## Step 6: Create package.json (If Missing)

Let me create a complete `package.json` for your project:

```json
{
  "name": "stop-ad-v2",
  "version": "0.0.1",
  "description": "STOP-AD Forms Angular - Submission Review Dashboard",
  "scripts": {
    "ng": "ng",
    "start": "ng serve",
    "build": "ng build",
    "watch": "ng build --watch --configuration development",
    "test": "ng test"
  },
  "private": true,
  "dependencies": {
    "@angular/animations": "^17.3.0",
    "@angular/cdk": "^17.3.0",
    "@angular/common": "^17.3.0",
    "@angular/compiler": "^17.3.0",
    "@angular/core": "^17.3.0",
    "@angular/forms": "^17.3.0",
    "@angular/material": "^17.3.0",
    "@angular/platform-browser": "^17.3.0",
    "@angular/platform-browser-dynamic": "^17.3.0",
    "@angular/router": "^17.3.0",
    "rxjs": "~7.8.0",
    "tslib": "^2.3.0",
    "zone.js": "~0.14.3"
  },
  "devDependencies": {
    "@angular-devkit/build-angular": "^17.3.0",
    "@angular/cli": "^17.3.0",
    "@angular/compiler-cli": "^17.3.0",
    "@types/jasmine": "~5.1.0",
    "jasmine-core": "~5.1.0",
    "karma": "~6.4.0",
    "karma-chrome-launcher": "~3.2.0",
    "karma-coverage": "~2.2.0",
    "karma-jasmine": "~5.1.0",
    "karma-jasmine-html-reporter": "~2.1.0",
    "typescript": "~5.2.2"
  }
}
```

---

## Step 7: Run the Development Server

```bash
# In Python Flask, you'd do:
# python app.py
# or: flask run

# In Angular, you do:
ng serve

# Or using npm script:
npm start
```

### What Happens?
1. Angular compiles your TypeScript → JavaScript
2. Bundles all files together
3. Starts a development server on `http://localhost:4200`
4. Watches for file changes (like Flask's debug mode)

**Expected Output:**
```
✔ Browser application bundle generation complete.

Initial Chunk Files   | Names         |  Raw Size
main.js               | main          |  50.2 kB
polyfills.js          | polyfills     |  33.1 kB
styles.css            | styles        |  15.3 kB

                      | Initial Total |  98.6 kB

Build at: 2024-12-08T10:30:00.000Z - Hash: abc123def456
** Angular Live Development Server is listening on localhost:4200 **
✔ Compiled successfully.
```

### Access Your Application
Open your browser and go to: **http://localhost:4200**

---

## Step 8: Making Changes (Development Workflow)

### The workflow is very similar to Python development:

1. **Make code changes** in your editor
2. **Save the file**
3. **Angular auto-reloads** (like Flask debug mode)
4. **See changes immediately** in browser

```bash
# Edit a file
code src/app/components/view-scores/view-scores.component.ts

# Save it (Cmd+S)
# Browser automatically refreshes! ✨
```

---

## Common Commands Cheat Sheet

| Task | Python/Flask | Angular |
|------|--------------|---------|
| Install dependencies | `pip install -r requirements.txt` | `npm install` |
| Add new package | `pip install requests` | `npm install axios` |
| Run dev server | `python app.py` | `ng serve` |
| Run tests | `pytest` | `ng test` |
| Build for production | N/A (Python doesn't compile) | `ng build --configuration production` |
| Check types | `mypy .` | `ng build` (TypeScript checks automatically) |

---

## Understanding TypeScript (Python → TypeScript)

TypeScript is like Python with mandatory type hints!

### Python Example:
```python
# Python with type hints (optional)
from typing import List

def calculate_mean(values: List[float]) -> float:
    return sum(values) / len(values)

class Submission:
    submission_id: str
    score: float
    
    def __init__(self, submission_id: str, score: float):
        self.submission_id = submission_id
        self.score = score
```

### TypeScript Equivalent:
```typescript
// TypeScript (mandatory typing)
function calculateMean(values: number[]): number {
    return values.reduce((a, b) => a + b, 0) / values.length;
}

interface Submission {
    submissionId: string;
    score: number;
}

// Usage (types are checked at compile time!)
const submission: Submission = {
    submissionId: "242",
    score: 4.5
};
```

---

## Troubleshooting Common Issues

### Issue 1: "ng: command not found"
**Problem:** Angular CLI not installed or not in PATH

**Solution:**
```bash
npm install -g @angular/cli
```

### Issue 2: "npm: command not found"
**Problem:** Node.js not installed

**Solution:**
```bash
# Install Node.js using Homebrew
brew install node
```

### Issue 3: Port 4200 already in use
**Problem:** Another app is using port 4200

**Solution:**
```bash
# Option 1: Kill the process
lsof -ti:4200 | xargs kill

# Option 2: Use a different port
ng serve --port 4201
```

### Issue 4: "Cannot find module" errors
**Problem:** Dependencies not installed

**Solution:**
```bash
# Delete node_modules and reinstall (like creating fresh conda env)
rm -rf node_modules package-lock.json
npm install
```

### Issue 5: TypeScript errors
**Problem:** Type mismatches in code

**Solution:**
- Read the error message carefully (TypeScript errors are usually very helpful)
- Fix the type mismatch in your code
- Similar to fixing mypy errors in Python

---

## Environment Configuration

Angular uses environment files similar to Python config files.

### Development Config: `src/environments/environment.ts`
```typescript
// Like: config/development.py
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/api',
  debug: true
};
```

### Production Config: `src/environments/environment.prod.ts`
```typescript
// Like: config/production.py
export const environment = {
  production: true,
  apiUrl: 'https://api.stopad.org/api',
  debug: false
};
```

### Usage in Code:
```typescript
import { environment } from '../environments/environment';

console.log(environment.apiUrl);  // Uses correct config automatically
```

---

## Hot Reloading (Like Flask Debug Mode)

When you run `ng serve`, Angular watches for file changes:

```bash
# Start dev server with hot reload
ng serve

# Now edit any file and save
# Browser automatically refreshes! 🔥
```

This is like Flask's:
```python
if __name__ == '__main__':
    app.run(debug=True)  # Auto-reloads on file changes
```

---

## Building for Production

```bash
# In Angular (compiles/bundles everything)
ng build --configuration production

# Output goes to: dist/stop-ad-v2/
# These are static files you can deploy anywhere!
```

Unlike Python (which runs on a server), Angular builds to static HTML/JS/CSS files that can be hosted on:
- AWS S3 + CloudFront
- Netlify
- Vercel
- GitHub Pages
- Any static file server

---

## Quick Start Summary

```bash
# 1. Install Node.js (one-time)
brew install node

# 2. Install Angular CLI (one-time)
npm install -g @angular/cli

# 3. Navigate to project
cd /Users/bsaldana/Documents/git_repos/stop-ad-v2

# 4. Install dependencies
npm install

# 5. Run dev server
ng serve

# 6. Open browser
open http://localhost:4200
```

---

## Next Steps for Your Project

Since your app needs a backend API, you'll want to:

### Option 1: Create Python Backend (Recommended for you!)
```bash
# In a new terminal, separate directory
mkdir stop-ad-backend
cd stop-ad-backend

# Create conda environment
conda create -n stopad-api python=3.11
conda activate stopad-api

# Install Flask
pip install flask flask-cors synapseclient

# Create app.py (see example below)
```

**Example Python Backend (`app.py`):**
```python
from flask import Flask, jsonify
from flask_cors import CORS
import synapseclient

app = Flask(__name__)
CORS(app)  # Enable CORS for Angular frontend

# Initialize Synapse client
syn = synapseclient.Synapse()
# syn.login()  # Configure OAuth later

@app.route('/api/submissions')
def get_submissions():
    """Get all submissions - corresponds to R get_submissions()"""
    # TODO: Fetch from Synapse
    submissions = [
        {
            'submissionId': '242',
            'submissionName': 'Test Compound',
            'submitterName': 'Jane Doe',
            'submissionDate': '2024-12-01T10:00:00Z',
            'status': 'pending'
        }
    ]
    return jsonify(submissions)

@app.route('/api/scores/summarized/<submission_id>')
def get_summarized_scores(submission_id):
    """Calculate summarized scores - corresponds to R calculate_submission_score()"""
    # TODO: Implement geometric mean calculations
    score_data = {
        'submissionId': submission_id,
        'submissionName': 'Test Compound',
        'overallScore': 3.87,
        'reviewCount': 3,
        'lastReviewed': '2024-12-05T16:00:00Z',
        'sectionScores': []
    }
    return jsonify(score_data)

if __name__ == '__main__':
    app.run(port=3000, debug=True)
```

**Run both simultaneously:**
```bash
# Terminal 1: Angular frontend
cd /Users/bsaldana/Documents/git_repos/stop-ad-v2
ng serve

# Terminal 2: Python backend
cd /path/to/stop-ad-backend
conda activate stopad-api
python app.py

# Now Angular (port 4200) can talk to Python backend (port 3000)!
```

---

## Learning Resources

### TypeScript (for Python developers)
- **Official Docs:** https://www.typescriptlang.org/docs/handbook/typescript-in-5-minutes.html
- Similar to Python type hints, but mandatory

### Angular Basics
- **Tour of Heroes Tutorial:** https://angular.io/tutorial
- Best way to learn Angular fundamentals (takes ~2 hours)

### RxJS (Reactive Programming)
- **Introduction:** https://rxjs.dev/guide/overview
- Think of it like Python's asyncio, but for handling data streams

---

## Summary

**Angular ecosystem ≈ Python ecosystem:**
- Node.js ≈ Python interpreter
- npm ≈ pip/conda
- package.json ≈ requirements.txt
- node_modules/ ≈ conda env
- TypeScript ≈ Python with mandatory type hints
- ng serve ≈ flask run (with hot reload)

**You already know the concepts, just different syntax!** 🎉

---

## Need Help?

If you get stuck:
1. Check the terminal output (errors are usually clear)
2. Check browser console (F12 → Console tab)
3. Read the error message carefully (TypeScript errors are helpful!)
4. Google the error message (Stack Overflow is your friend)
5. Refer to Angular docs: https://angular.io

**Common pattern in errors:**
- TypeScript errors → Fix type mismatches
- Angular errors → Check imports in `app.module.ts`
- Runtime errors → Check browser console

Good luck! You've got this! 🚀

