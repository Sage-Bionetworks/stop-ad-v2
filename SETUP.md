# STOP-AD Forms Angular - Setup Guide

## Quick Start

### Prerequisites
- Node.js (v18 or higher)
- npm (v9 or higher)
- Angular CLI (v17 or higher)

### Installation

1. **Install Angular CLI** (if not already installed)
```bash
npm install -g @angular/cli
```

2. **Install Project Dependencies**
```bash
npm install
```

3. **Configure Environment**
Edit `src/environments/environment.ts` with your backend API URL:
```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/api'  // Update this
};
```

4. **Run Development Server**
```bash
ng serve
```

Navigate to `http://localhost:4200/` in your browser.

---

## Required npm Packages

The following packages are required (should be in `package.json`):

### Core Angular
```json
{
  "@angular/animations": "^17.0.0",
  "@angular/common": "^17.0.0",
  "@angular/compiler": "^17.0.0",
  "@angular/core": "^17.0.0",
  "@angular/forms": "^17.0.0",
  "@angular/platform-browser": "^17.0.0",
  "@angular/platform-browser-dynamic": "^17.0.0",
  "@angular/router": "^17.0.0"
}
```

### Angular Material
```json
{
  "@angular/material": "^17.0.0",
  "@angular/cdk": "^17.0.0"
}
```

### Other Dependencies
```json
{
  "rxjs": "~7.8.0",
  "tslib": "^2.3.0",
  "zone.js": "~0.14.2"
}
```

### Dev Dependencies
```json
{
  "@angular-devkit/build-angular": "^17.0.0",
  "@angular/cli": "^17.0.0",
  "@angular/compiler-cli": "^17.0.0",
  "typescript": "~5.2.2"
}
```

---

## Project Structure

```
stop-ad-v2/
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   └── view-scores/           # View Summarized Scores tab
│   │   │       ├── view-scores.component.ts
│   │   │       ├── view-scores.component.html
│   │   │       └── view-scores.component.scss
│   │   ├── models/
│   │   │   └── model.ts               # All data models
│   │   ├── services/
│   │   │   └── score.service.ts       # API service layer
│   │   └── app.module.ts              # Main module
│   └── environments/
│       ├── environment.ts             # Dev configuration
│       └── environment.prod.ts        # Prod configuration
├── MIGRATION_GUIDE.md                 # Migration documentation
├── BACKEND_API_SPEC.md                # API specification
├── SETUP.md                           # This file
└── README.md                          # Project overview
```

---

## Component Status

### ✅ Completed
- **View Summarized Scores** - Fully migrated from R Shiny
  - Submission selection
  - Score display (overall, section, variable)
  - Expandable sections
  - CSV export
  - Color-coded visualization
  - Responsive design

### 🚧 To Do
- Submit Review Form
- Edit Existing Reviews
- Admin Dashboard
- User Management
- Authentication Flow UI

---

## Development Workflow

### 1. Start Development Server
```bash
ng serve
```
App will be available at `http://localhost:4200/`
Auto-reloads on file changes.

### 2. Build for Production
```bash
ng build --configuration production
```
Output will be in `dist/` directory.

### 3. Run Tests
```bash
# Unit tests
ng test

# E2E tests
ng e2e

# Code coverage
ng test --code-coverage
```

### 4. Linting
```bash
ng lint
```

---

## Configuration

### Angular Material Theme
Add to `src/styles.scss`:
```scss
@import '@angular/material/prebuilt-themes/indigo-pink.css';

// Or create custom theme
@use '@angular/material' as mat;
@include mat.core();

$primary: mat.define-palette(mat.$indigo-palette);
$accent: mat.define-palette(mat.$pink-palette);
$theme: mat.define-light-theme((
  color: (
    primary: $primary,
    accent: $accent,
  )
));

@include mat.all-component-themes($theme);
```

### Global Styles
In `src/styles.scss`:
```scss
/* Global styles */
body {
  margin: 0;
  font-family: Roboto, "Helvetica Neue", sans-serif;
}

html, body {
  height: 100%;
}
```

---

## Backend Setup (Required)

The Angular frontend requires a backend API. See `BACKEND_API_SPEC.md` for details.

### Quick Backend Setup Options

#### Option 1: Node.js/Express
```bash
# In a separate directory
npm init -y
npm install express cors synapseclient
```

Create `server.js`:
```javascript
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Implement endpoints from BACKEND_API_SPEC.md
app.get('/api/submissions', (req, res) => {
  // Fetch from Synapse
  res.json([]);
});

app.listen(3000, () => {
  console.log('API server running on port 3000');
});
```

#### Option 2: Python/Flask
```bash
pip install flask flask-cors synapseclient
```

Create `app.py`:
```python
from flask import Flask, jsonify
from flask_cors import CORS
import synapseclient

app = Flask(__name__)
CORS(app)

syn = synapseclient.Synapse()

@app.route('/api/submissions')
def get_submissions():
    # Fetch from Synapse
    return jsonify([])

if __name__ == '__main__':
    app.run(port=3000)
```

#### Option 3: Adapt R Shiny Backend
Port R functions to REST endpoints using `plumber` package:
```r
library(plumber)

#* @get /api/submissions
function() {
  get_submissions()
}

# Run with: plumber::pr_run(pr, port=3000)
```

---

## Authentication Setup

### 1. Create Auth Service
```bash
ng generate service services/auth
```

### 2. Implement Synapse OAuth
See Synapse documentation: https://rest-docs.synapse.org/rest/org/sagebionetworks/repo/model/auth/OAuth2Client.html

### 3. Create HTTP Interceptor
```bash
ng generate interceptor interceptors/auth
```

### 4. Update app.module.ts
```typescript
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { AuthInterceptor } from './interceptors/auth.interceptor';

@NgModule({
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true
    }
  ]
})
```

---

## Troubleshooting

### Issue: "Cannot find module '@angular/core'"
**Solution:** Run `npm install`

### Issue: "Port 4200 is already in use"
**Solution:** 
- Kill existing process: `lsof -ti:4200 | xargs kill`
- Or use different port: `ng serve --port 4201`

### Issue: CORS errors
**Solution:** Backend must include CORS headers:
```javascript
res.setHeader('Access-Control-Allow-Origin', 'http://localhost:4200');
res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
```

### Issue: Scores not loading
**Solution:**
1. Check browser console for errors
2. Verify backend API is running
3. Confirm API URL in environment.ts is correct
4. Check network tab in browser DevTools

### Issue: Authentication fails
**Solution:**
1. Verify Synapse OAuth client is configured
2. Check token is being sent in headers
3. Confirm user is member of STOP-AD_Reviewers team

---

## Environment Variables

### Development (.env or environment.ts)
```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/api',
  synapseAuthUrl: 'https://signin.synapse.org',
  synapseClientId: 'YOUR_CLIENT_ID',
  debug: true
};
```

### Production
```typescript
export const environment = {
  production: true,
  apiUrl: 'https://api.your-domain.com/api',
  synapseAuthUrl: 'https://signin.synapse.org',
  synapseClientId: 'YOUR_CLIENT_ID',
  debug: false
};
```

---

## Deployment

### Build
```bash
ng build --configuration production
```

### Deploy to Static Hosting

#### Option 1: AWS S3 + CloudFront
```bash
aws s3 sync dist/stop-ad-v2 s3://your-bucket-name
aws cloudfront create-invalidation --distribution-id YOUR_DIST_ID --paths "/*"
```

#### Option 2: Netlify
```bash
npm install -g netlify-cli
netlify deploy --prod --dir=dist/stop-ad-v2
```

#### Option 3: Vercel
```bash
npm install -g vercel
vercel --prod
```

#### Option 4: GitHub Pages
```bash
ng build --configuration production --base-href /stop-ad-v2/
npx angular-cli-ghpages --dir=dist/stop-ad-v2
```

---

## Next Steps

1. ✅ Review the migrated code
2. ⬜ Set up backend API (see BACKEND_API_SPEC.md)
3. ⬜ Implement authentication
4. ⬜ Test with real Synapse data
5. ⬜ Migrate additional tabs/features
6. ⬜ Add unit tests
7. ⬜ Add E2E tests
8. ⬜ Deploy to staging environment
9. ⬜ User acceptance testing
10. ⬜ Deploy to production

---

## Resources

- **Angular Documentation**: https://angular.io/docs
- **Angular Material**: https://material.angular.io/
- **RxJS**: https://rxjs.dev/
- **Synapse API**: https://rest-docs.synapse.org/
- **Original R Shiny App**: https://github.com/Sage-Bionetworks/stopadforms

## Support

For issues or questions:
1. Check this guide
2. Review MIGRATION_GUIDE.md
3. Check BACKEND_API_SPEC.md
4. Review inline code comments
5. Contact development team

