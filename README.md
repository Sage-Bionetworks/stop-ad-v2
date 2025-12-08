# STOP-AD FORMS ANGULAR

A modern Angular implementation of the STOP-AD compound submission review dashboard, replacing the legacy R Shiny application with improved performance and user experience.
Hackathon project by Jessica Britton and Beatriz Saldana.

## About

stopadforms-angular is a web application that allows reviewers to view and score submissions to the [STOP-AD Compound Submission Portal](https://stopadportal.synapse.org/#/). This application provides an interface for members of the STOP-AD review team to evaluate compound submissions and calculate weighted scores based on multiple criteria.

To use this application, you must be a member of the [STOP-AD_Reviewers Synapse team](https://www.synapse.org/#!Team:3403721) and be logged in to Synapse. To save reviews, you must be a Certified User on Synapse.

## Why Angular?

This project reimplements the original R Shiny application in Angular to address several key limitations:

### Performance Improvements
- **Faster Load Times**: Angular's ahead-of-time (AOT) compilation and optimized build process result in significantly faster initial load times compared to Shiny's server-side rendering
- **Client-Side Processing**: Moving computation to the client eliminates the latency inherent in Shiny's server-side architecture, providing immediate response to user interactions
- **Reduced Server Load**: Static hosting and client-side execution dramatically reduce infrastructure costs and eliminate server bottlenecks
- **Better Scalability**: Angular applications can be served via CDN and scale horizontally without additional compute resources

### Enhanced User Experience
- **Responsive Interface**: Angular's modern component architecture enables smoother animations, transitions, and overall responsiveness
- **Offline Capabilities**: Progressive Web App (PWA) features can enable offline access to previously loaded data
- **Mobile-First Design**: Better support for responsive design patterns and mobile device optimization
- **Real-Time Updates**: WebSocket integration allows for real-time collaboration features without polling overhead

### Development & Maintenance Benefits
- **Modern Tooling**: Access to the extensive JavaScript/TypeScript ecosystem, including robust testing frameworks, IDE support, and development tools
- **Separation of Concerns**: Clear separation between frontend (Angular) and backend (API services), enabling independent development and deployment
- **Type Safety**: TypeScript's static typing reduces runtime errors and improves code maintainability
- **Industry Standards**: Angular follows web standards and best practices, making it easier to onboard developers and find community support
- **CI/CD Integration**: Better compatibility with modern deployment pipelines and automated testing workflows

### Technical Advantages
- **Bundle Optimization**: Tree-shaking and lazy loading reduce initial bundle size and improve caching
- **State Management**: Robust state management solutions (NgRx, Akita) provide better data flow control than Shiny's reactive programming model
- **API-First Architecture**: Clean separation enables the backend to serve multiple clients (web, mobile, desktop) from a single API
- **Testing**: Comprehensive unit, integration, and end-to-end testing capabilities with frameworks like Jasmine, Karma, and Cypress

## Background: The STOP-AD Project

The Systematic Target Exploration and Potential for Alzheimer's Disease (STOP-AD) is a multi-institutional effort to systematically evaluate potential therapeutic targets for Alzheimer's disease. The compound submission portal allows researchers to submit compounds for review and evaluation by a team of experts.

This dashboard facilitates the review process by providing reviewers with:
- Structured forms for scoring submissions across multiple criteria
- Weighted scoring algorithms that incorporate clinical relevance multipliers
- Submission tracking and management capabilities
- Integration with Synapse for secure data storage and access control

## Scoring Methodology

The application implements a comprehensive scoring system that evaluates submissions based on multiple criteria, including but not limited to:
- Target validation strength
- Drug-like properties
- Mechanism of action clarity
- Clinical relevance (via multiplier)
- Feasibility of development

Detailed documentation of the scoring algorithms and weighting system will be provided in the application documentation.

## Authentication & Permissions

The application integrates with Synapse OAuth for authentication, ensuring that:
- Only authorized reviewers can access submissions
- Individual reviews are attributed to specific reviewers
- Synapse's existing permission model controls data access
- Certified Users can save and modify reviews

## Installation

```
npm install @angular/material @angular/cdk
npm install chart.js ng2-charts  # Optional, for charts
```

## Migration Status

### ✅ Completed Features

**View Summarized Scores Tab** - Fully migrated from R Shiny
- ✅ Submission selection dropdown
- ✅ Overall score display with metadata
- ✅ Expandable section scores
- ✅ Variable-level score breakdowns
- ✅ Reviewer score details
- ✅ Color-coded score visualization (traffic light system)
- ✅ CSV export functionality
- ✅ Responsive design for mobile/desktop
- ✅ Comprehensive error handling
- ✅ Loading states and feedback

### 📋 Architecture

**Frontend (Angular):**
- Component-based architecture with Angular Material
- RxJS for reactive state management
- HTTP client for API communication
- Type-safe models with TypeScript interfaces

**Backend (To Be Implemented):**
- REST API following specification in `BACKEND_API_SPEC.md`
- Synapse Python client integration
- OAuth authentication
- Geometric mean calculations matching R implementation
- Clinical multiplier application

### 📖 Documentation

- **[MIGRATION_GUIDE.md](MIGRATION_GUIDE.md)** - Comprehensive migration documentation
- **[BACKEND_API_SPEC.md](BACKEND_API_SPEC.md)** - Complete API specification
- **[SETUP.md](SETUP.md)** - Setup and installation guide

## Development

### Quick Start

1. **Install dependencies:**
```bash
npm install
```

2. **Configure environment:**
Edit `src/environments/environment.ts` with your backend API URL

3. **Run development server:**
```bash
ng serve
```

4. **Navigate to:** `http://localhost:4200/`

### Project Structure
```
src/app/
├── components/
│   └── view-scores/          # View Summarized Scores component
├── models/
│   └── model.ts              # TypeScript interfaces
├── services/
│   └── score.service.ts      # API service layer
└── app.module.ts             # Main module configuration
```

For detailed setup instructions, see [SETUP.md](SETUP.md).

## Deployment

### Build for Production
```bash
ng build --configuration production
```

Output will be in `dist/` directory, ready for static hosting on:
- AWS S3 + CloudFront
- Netlify
- Vercel
- GitHub Pages
- Any static file server

### Backend Deployment
The backend API must be deployed separately. See [BACKEND_API_SPEC.md](BACKEND_API_SPEC.md) for implementation requirements.

---

## Original R Shiny Implementation

This project replaces the original R Shiny implementation, which can be found at [Sage-Bionetworks/stopadforms](https://github.com/Sage-Bionetworks/stopadforms). The legacy Shiny application remains available at <https://sagebio.shinyapps.io/stopadforms/> for reference during the transition period.

## Contributing

Please note that this project is released with a Contributor Code of Conduct. By contributing to this project, you agree to abide by its terms.

## License

This project is licensed under the MIT License - see the LICENSE file for details.
