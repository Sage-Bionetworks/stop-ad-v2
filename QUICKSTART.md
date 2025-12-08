# Quick Start Guide - 5 Minutes to Running App! ⚡

## For Python Developers New to Angular

Follow these steps to get your app running in ~5 minutes.

---

## Step 1: Install Node.js (One-time setup)

Open Terminal and run:

```bash
# Install Homebrew if you don't have it
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install Node.js
brew install node

# Verify
node --version  # Should show v18+ 
npm --version   # Should show v9+
```

✅ **Done!** Node.js is like your Python interpreter, npm is like pip/conda.

---

## Step 2: Install Angular CLI (One-time setup)

```bash
npm install -g @angular/cli

# Verify
ng version
```

✅ **Done!** Angular CLI is like installing Flask or Django globally.

---

## Step 3: Install Frontend Dependencies

```bash
# Navigate to your project
cd /Users/bsaldana/Documents/git_repos/stop-ad-v2

# Install all packages (like: pip install -r requirements.txt)
npm install
```

This will take 1-2 minutes and install ~1200 packages (yes, JavaScript has many dependencies!).

✅ **Done!** Dependencies installed to `node_modules/` folder.

---

## Step 4: Set Up Python Backend (Optional but recommended)

Open a NEW terminal window:

```bash
# Create conda environment (you know this!)
conda create -n stopad-api python=3.11
conda activate stopad-api

# Navigate to backend folder
cd /Users/bsaldana/Documents/git_repos/stop-ad-v2/example-backend

# Install Python dependencies
pip install -r requirements.txt
```

✅ **Done!** Backend ready to run.

---

## Step 5: Run Everything! 🚀

### Terminal 1 - Backend (Python):
```bash
cd /Users/bsaldana/Documents/git_repos/stop-ad-v2/example-backend
conda activate stopad-api
python app.py
```

You should see:
```
🚀 STOP-AD Backend API starting...
📍 Running on: http://localhost:3000
✨ Ready to serve Angular frontend!
```

### Terminal 2 - Frontend (Angular):
```bash
cd /Users/bsaldana/Documents/git_repos/stop-ad-v2
ng serve
```

You should see:
```
✔ Browser application bundle generation complete.
** Angular Live Development Server is listening on localhost:4200 **
✔ Compiled successfully.
```

---

## Step 6: Open Your Browser

Navigate to: **http://localhost:4200**

You should see the STOP-AD Forms dashboard! 🎉

---

## What You'll See

- **Title bar:** "STOP-AD Forms - Submission Review Dashboard"
- **Dropdown:** Select a submission (mock data for now)
- **Scores:** Overall score, section scores, expandable details
- **Actions:** Expand All, Collapse All, Download CSV

---

## Making Changes

1. Edit any `.ts`, `.html`, or `.scss` file in `src/app/`
2. Save the file (Cmd+S)
3. Watch your browser **automatically reload** with changes! ✨

This is called "Hot Module Replacement" - like Flask's debug mode but faster!

---

## Common Issues & Solutions

### "ng: command not found"
```bash
npm install -g @angular/cli
```

### "npm: command not found"
```bash
brew install node
```

### Port 4200 already in use
```bash
# Kill the process
lsof -ti:4200 | xargs kill

# Or use different port
ng serve --port 4201
```

### Backend not connecting
- Make sure backend is running on port 3000
- Check `src/environments/environment.ts` has correct API URL
- Look for CORS errors in browser console (F12)

---

## File Structure Quick Reference

```
stop-ad-v2/
├── src/app/
│   ├── components/view-scores/    ← Your main component
│   ├── models/model.ts             ← Data types
│   ├── services/score.service.ts   ← API calls
│   └── app.module.ts               ← App configuration
├── example-backend/
│   └── app.py                      ← Python Flask API
└── package.json                    ← Dependencies (like requirements.txt)
```

---

## Next Steps

1. ✅ Get app running (you just did this!)
2. 📖 Read `GETTING_STARTED_FOR_PYTHON_DEVS.md` for deeper understanding
3. 🔧 Modify the mock backend to use real Synapse data
4. 🎨 Customize the UI to your liking
5. 🚀 Deploy to production

---

## Need Help?

- **General Angular:** https://angular.io/tutorial
- **TypeScript Basics:** https://www.typescriptlang.org/docs/handbook/typescript-in-5-minutes.html
- **Your Project Docs:**
  - `GETTING_STARTED_FOR_PYTHON_DEVS.md` - Detailed guide
  - `MIGRATION_GUIDE.md` - Migration documentation
  - `BACKEND_API_SPEC.md` - API specification
  - `SETUP.md` - Complete setup guide

---

## Summary of Commands

```bash
# ONE-TIME SETUP
brew install node
npm install -g @angular/cli
npm install  # in project directory

# EVERY TIME YOU DEVELOP
# Terminal 1: Backend
cd example-backend
conda activate stopad-api
python app.py

# Terminal 2: Frontend  
cd /Users/bsaldana/Documents/git_repos/stop-ad-v2
ng serve

# Open browser to: http://localhost:4200
```

**That's it! Happy coding! 🎉**

