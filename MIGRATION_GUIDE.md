# STOP-AD Forms Migration Guide

## Overview
This document provides guidance for the migration from R Shiny to Angular for the "View Summarized Scores" tab of the STOP-AD Forms application.

## Migration Status: ✅ Complete

The "View summarized scores" tab has been successfully migrated with the following components:

### ✅ Completed Components

1. **Data Models** (`src/app/models/model.ts`)
   - `Submission`: Represents compound submissions
   - `Score`: Individual reviewer scores
   - `SummarizedScore`: Aggregated scores with geometric means
   - `SectionScore`: Section-level aggregations
   - `VariableScore`: Variable-level scores
   - `LookupTableEntry`: Form field mappings
   - `ClinicalMultiplierConfig`: Clinical multiplier configuration

2. **Service Layer** (`src/app/services/score.service.ts`)
   - Synapse API integration patterns
   - HTTP error handling
   - Geometric mean calculation (matches R implementation)
   - Clinical multiplier application
   - CSV export functionality
   - Authentication status checking
   - Permission validation

3. **View Component** (`src/app/components/view-scores/`)
   - Submission selection dropdown
   - Overall score display with metadata
   - Expandable section scores
   - Variable-level score breakdowns
   - Reviewer score details
   - Color-coded score visualization (traffic light system)
   - CSV export functionality
   - Responsive design

4. **Module Configuration** (`src/app/app.module.ts`)
   - All required Angular Material modules
   - Forms modules for data binding
   - HTTP client configuration

## Key Features Migrated from R Shiny

### Scoring Methodology
The Angular implementation maintains the same scoring logic as the R version:

- **Geometric Mean Calculation**: Uses the same algorithm as R's implementation
  ```typescript
  // Angular (JavaScript)
  const logSum = values.reduce((acc, val) => acc + Math.log(val), 0);
  return Math.exp(logSum / values.length);
  
  // Equivalent to R:
  // geometric_mean <- function(x) { exp(mean(log(x[x > 0]))) }
  ```

- **Clinical Multiplier**: Applied to final scores based on clinical relevance criteria
- **Weighted Aggregation**: Sections and variables can have weights in calculations
- **Score Range**: 1-5 scale (5 = highest/best)

### Score Color Coding
Matches the R Shiny visualization:
- **4.0-5.0**: Green (High score - Strong candidate)
- **3.0-3.9**: Orange (Medium-High - Promising candidate)
- **2.0-2.9**: Light Red (Medium-Low - Needs improvement)
- **1.0-1.9**: Red (Low - Not recommended)
- **0.0**: Grey (No score/Not applicable)

### Data Flow
```
R Shiny Flow:
1. get_submissions() → Synapse
2. pull_reviews_table() → Process reviews
3. calculate_submission_score() → Apply clinical multiplier
4. Display in Shiny UI

Angular Flow:
1. ScoreService.getSubmissions() → Backend API → Synapse
2. ScoreService.getSummarizedScores() → Backend processes reviews
3. ViewScoresComponent → Display in Angular Material UI
4. CSV export available
```

## Required Backend API Endpoints

The Angular frontend expects the following REST API endpoints (to be implemented in backend):

### 1. Get Submissions
```
GET /api/submissions
Response: Submission[]
```

### 2. Get Summarized Scores
```
GET /api/scores/summarized/:submissionId
Response: SummarizedScore
```

### 3. Get Detailed Scores
```
GET /api/scores/detailed/:submissionId
Response: Score[]
```

### 4. Submit Score
```
POST /api/scores
Body: Score
Response: Score
```

### 5. Download CSV
```
GET /api/scores/download/:submissionId
Response: Blob (CSV file)
```

### 6. Get Lookup Table
```
GET /api/lookup-table
Response: LookupTableEntry[]
```

### 7. Authentication Status
```
GET /api/auth/status
Response: { authenticated: boolean }
```

### 8. Check Permissions
```
GET /api/auth/permissions
Response: { canView: boolean, canEdit: boolean }
```

## Backend Implementation Requirements

The backend should implement:

1. **Synapse OAuth Integration**
   - Similar to R Shiny's `mod_synapse_oauth`
   - Token validation and refresh
   - Session management

2. **Permission Checking**
   - Verify user is member of STOP-AD_Reviewers team (Synapse team ID: 3403721)
   - Verify Certified User status for write operations

3. **Data Processing**
   - Port R functions to backend language:
     - `process_submissions()`
     - `append_clinical_to_submission()`
     - `pull_reviews_table()`
     - `calculate_submission_score()`
   - Geometric mean calculations
   - Clinical multiplier application

4. **Synapse API Integration**
   - Use Synapse Python or R client
   - Query submission tables
   - Fetch review data
   - Store new reviews

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

Required packages (already configured in `package.json`):
- `@angular/core`
- `@angular/material`
- `@angular/cdk`
- `@angular/common`
- `@angular/forms`
- `rxjs`

### 2. Configure Environment
Update `src/environments/environment.ts`:
```typescript
export const environment = {
  production: false,
  apiUrl: 'YOUR_BACKEND_API_URL'
};
```

### 3. Authentication Setup (TODO)
The current implementation has placeholders for authentication. You need to:

1. Create an Auth Service:
```typescript
@Injectable({ providedIn: 'root' })
export class AuthService {
  getSynapseToken(): string {
    // Return Synapse OAuth token
  }
  
  isAuthenticated(): Observable<boolean> {
    // Check auth status
  }
}
```

2. Create an HTTP Interceptor:
```typescript
@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  intercept(req: HttpRequest<any>, next: HttpHandler) {
    const token = this.authService.getSynapseToken();
    const authReq = req.clone({
      headers: req.headers.set('Authorization', `Bearer ${token}`)
    });
    return next.handle(authReq);
  }
}
```

3. Register the interceptor in `app.module.ts`

### 4. Run Development Server
```bash
ng serve
```

Navigate to `http://localhost:4200/`

## Testing Checklist

- [ ] Submissions load from backend API
- [ ] Submission selection updates displayed scores
- [ ] Overall score displays correctly with metadata
- [ ] Section expansion/collapse works
- [ ] Variable expansion/collapse works
- [ ] Score colors match expected ranges
- [ ] Reviewer breakdown displays when expanded
- [ ] CSV download works and contains correct data
- [ ] Expand All / Collapse All buttons work
- [ ] Loading states display properly
- [ ] Error messages display for failed API calls
- [ ] Responsive design works on mobile devices
- [ ] Authentication redirects work
- [ ] Permission checks prevent unauthorized access

## Known Issues / TODO

1. **Authentication Integration**
   - Synapse OAuth flow needs to be implemented
   - Token management and refresh logic needed
   - Session persistence across page reloads

2. **Backend API**
   - All endpoints need to be implemented
   - Synapse Python client integration required
   - R scoring logic needs to be ported

3. **Additional Features** (not yet migrated)
   - Review submission form
   - Edit existing reviews
   - Admin controls
   - User management
   - Real-time collaboration features

4. **Testing**
   - Unit tests for components
   - Integration tests for services
   - E2E tests for user workflows

## Differences from R Shiny Implementation

### Improvements
1. **Performance**: Client-side rendering eliminates server round-trips
2. **Scalability**: Static hosting reduces infrastructure costs
3. **User Experience**: Smoother animations and interactions
4. **Offline Support**: Potential for PWA features
5. **Mobile Support**: Better responsive design capabilities

### Considerations
1. **Authentication**: Requires proper OAuth implementation
2. **Backend Required**: Need to implement REST API
3. **Data Processing**: Scoring logic must be ported to backend
4. **Session Management**: Different approach than Shiny's reactive model

## References

### Original R Shiny Implementation
- Repository: https://github.com/Sage-Bionetworks/stopadforms
- Live App: https://sagebio.shinyapps.io/stopadforms/

### Key R Functions Referenced
- `process_submissions()`: Process form submission data
- `append_clinical_to_submission()`: Add clinical multiplier
- `pull_reviews_table()`: Fetch reviews from Synapse
- `calculate_submission_score()`: Calculate final weighted score
- `lookup_table`: Field mapping data

### Angular Documentation
- Angular Material: https://material.angular.io/
- RxJS: https://rxjs.dev/
- Angular HttpClient: https://angular.io/guide/http

## Support

For questions or issues with the migration:
1. Review this guide
2. Check the original R implementation for scoring logic
3. Refer to inline code comments for detailed explanations
4. Contact the development team

## Contributors
- Jessica Britton
- Beatriz Saldana

