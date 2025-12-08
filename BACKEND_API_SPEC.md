# STOP-AD Backend API Specification

## Overview
This document specifies the REST API endpoints required to support the Angular frontend for the STOP-AD Forms application.

## Base URL
```
Development: http://localhost:3000/api
Production: https://your-api-domain.com/api
```

## Authentication
All endpoints require Synapse OAuth authentication.

### Headers
```
Authorization: Bearer <synapse_oauth_token>
Content-Type: application/json
```

### Authentication Flow
1. Frontend redirects to Synapse OAuth login
2. User authenticates with Synapse
3. Synapse redirects back with authorization code
4. Frontend exchanges code for access token
5. Token included in all API requests

### Required Synapse Permissions
- **View Scores**: Member of STOP-AD_Reviewers team (ID: 3403721)
- **Submit Reviews**: Synapse Certified User

## Endpoints

### 1. Authentication

#### Check Authentication Status
```http
GET /auth/status
```

**Response 200 OK**
```json
{
  "authenticated": true,
  "userId": "3350396",
  "username": "jdoe",
  "displayName": "John Doe"
}
```

**Response 401 Unauthorized**
```json
{
  "authenticated": false,
  "error": "No valid authentication token"
}
```

---

#### Check User Permissions
```http
GET /auth/permissions
```

**Response 200 OK**
```json
{
  "canView": true,
  "canEdit": true,
  "isCertified": true,
  "isReviewer": true,
  "teams": ["3403721"]
}
```

**Response 403 Forbidden**
```json
{
  "canView": false,
  "canEdit": false,
  "error": "User is not a member of STOP-AD_Reviewers team"
}
```

---

### 2. Submissions

#### Get All Submissions
Retrieves all compound submissions available for review.

```http
GET /submissions
```

**Query Parameters**
- `status` (optional): Filter by status (e.g., "pending", "reviewed", "approved")
- `limit` (optional): Number of results to return (default: 100)
- `offset` (optional): Pagination offset (default: 0)

**Response 200 OK**
```json
[
  {
    "submissionId": "242",
    "submissionName": "Compound XYZ-123",
    "submitterId": "3350396",
    "submitterName": "Jane Smith",
    "submissionDate": "2024-12-01T10:30:00Z",
    "status": "pending_review",
    "compoundName": "XYZ-123",
    "targetName": "APP",
    "clinicalMultiplier": 1.5
  },
  {
    "submissionId": "243",
    "submissionName": "Compound ABC-456",
    "submitterId": "3350397",
    "submitterName": "Bob Johnson",
    "submissionDate": "2024-12-02T14:20:00Z",
    "status": "reviewed",
    "compoundName": "ABC-456",
    "targetName": "BACE1",
    "clinicalMultiplier": 1.2
  }
]
```

**Response 403 Forbidden**
```json
{
  "error": "User does not have permission to view submissions"
}
```

---

#### Get Single Submission
```http
GET /submissions/:submissionId
```

**Response 200 OK**
```json
{
  "submissionId": "242",
  "submissionName": "Compound XYZ-123",
  "submitterId": "3350396",
  "submitterName": "Jane Smith",
  "submissionDate": "2024-12-01T10:30:00Z",
  "status": "pending_review",
  "compoundName": "XYZ-123",
  "targetName": "APP",
  "clinicalMultiplier": 1.5,
  "formData": {
    "target_validation": 4,
    "mechanism_clarity": 5,
    "druglike_properties": 3,
    "clinical_relevance": "high"
  }
}
```

**Response 404 Not Found**
```json
{
  "error": "Submission not found"
}
```

---

### 3. Scores

#### Get Summarized Scores
Returns aggregated scores for a submission, calculated using geometric mean.

```http
GET /scores/summarized/:submissionId
```

**Response 200 OK**
```json
{
  "submissionId": "242",
  "submissionName": "Compound XYZ-123",
  "overallScore": 3.87,
  "reviewCount": 3,
  "lastReviewed": "2024-12-05T16:45:00Z",
  "clinicalMultiplier": 1.5,
  "sectionScores": [
    {
      "sectionName": "target_validation",
      "sectionDisplayName": "Target Validation",
      "geometricMean": 4.12,
      "weight": 0.3,
      "variableScores": [
        {
          "variableName": "genetic_evidence",
          "variableDisplayName": "Genetic Evidence",
          "geometricMean": 4.5,
          "scores": [4, 5, 5],
          "weight": 0.4,
          "reviewerScores": [
            {
              "reviewerId": "3350398",
              "reviewerName": "Dr. Alice Brown",
              "score": 4
            },
            {
              "reviewerId": "3350399",
              "reviewerName": "Dr. Charlie Davis",
              "score": 5
            },
            {
              "reviewerId": "3350400",
              "reviewerName": "Dr. Eve Wilson",
              "score": 5
            }
          ]
        },
        {
          "variableName": "pathway_understanding",
          "variableDisplayName": "Pathway Understanding",
          "geometricMean": 3.8,
          "scores": [3, 4, 4],
          "weight": 0.3,
          "reviewerScores": [
            {
              "reviewerId": "3350398",
              "reviewerName": "Dr. Alice Brown",
              "score": 3
            },
            {
              "reviewerId": "3350399",
              "reviewerName": "Dr. Charlie Davis",
              "score": 4
            },
            {
              "reviewerId": "3350400",
              "reviewerName": "Dr. Eve Wilson",
              "score": 4
            }
          ]
        }
      ],
      "reviewerScores": [
        {
          "reviewerId": "3350398",
          "reviewerName": "Dr. Alice Brown",
          "geometricMean": 3.9
        },
        {
          "reviewerId": "3350399",
          "reviewerName": "Dr. Charlie Davis",
          "geometricMean": 4.2
        },
        {
          "reviewerId": "3350400",
          "reviewerName": "Dr. Eve Wilson",
          "geometricMean": 4.3
        }
      ]
    }
  ]
}
```

**Response 404 Not Found**
```json
{
  "error": "No scores found for submission"
}
```

---

#### Get Detailed Scores
Returns all individual score entries for a submission.

```http
GET /scores/detailed/:submissionId
```

**Response 200 OK**
```json
[
  {
    "submissionId": "242",
    "submissionName": "Compound XYZ-123",
    "sectionName": "target_validation",
    "variableName": "genetic_evidence",
    "score": 4,
    "reviewerId": "3350398",
    "reviewerName": "Dr. Alice Brown",
    "reviewDate": "2024-12-03T10:15:00Z",
    "comments": "Strong genetic evidence from GWAS studies",
    "weight": 0.4
  },
  {
    "submissionId": "242",
    "submissionName": "Compound XYZ-123",
    "sectionName": "target_validation",
    "variableName": "genetic_evidence",
    "score": 5,
    "reviewerId": "3350399",
    "reviewerName": "Dr. Charlie Davis",
    "reviewDate": "2024-12-04T14:30:00Z",
    "comments": "Excellent genetic validation",
    "weight": 0.4
  }
]
```

---

#### Submit Score
Create or update a review score for a submission.

```http
POST /scores
```

**Request Body**
```json
{
  "submissionId": "242",
  "sectionName": "target_validation",
  "variableName": "genetic_evidence",
  "score": 4,
  "comments": "Strong genetic evidence from GWAS studies"
}
```

**Response 201 Created**
```json
{
  "submissionId": "242",
  "submissionName": "Compound XYZ-123",
  "sectionName": "target_validation",
  "variableName": "genetic_evidence",
  "score": 4,
  "reviewerId": "3350398",
  "reviewerName": "Dr. Alice Brown",
  "reviewDate": "2024-12-08T10:15:00Z",
  "comments": "Strong genetic evidence from GWAS studies",
  "weight": 0.4
}
```

**Response 403 Forbidden**
```json
{
  "error": "User must be a Certified User to submit reviews"
}
```

**Response 400 Bad Request**
```json
{
  "error": "Invalid score value. Must be between 1 and 5"
}
```

---

#### Download Scores as CSV
```http
GET /scores/download/:submissionId
```

**Query Parameters**
- `format` (optional): "wide" or "long" (default: "long")
- `includeComments` (optional): boolean (default: true)

**Response 200 OK**
```
Content-Type: text/csv
Content-Disposition: attachment; filename="scores_242_2024-12-08.csv"

submissionId,submissionName,sectionName,variableName,reviewerId,reviewerName,score,comments,reviewDate
242,Compound XYZ-123,target_validation,genetic_evidence,3350398,Dr. Alice Brown,4,Strong genetic evidence,2024-12-03T10:15:00Z
242,Compound XYZ-123,target_validation,genetic_evidence,3350399,Dr. Charlie Davis,5,Excellent validation,2024-12-04T14:30:00Z
```

---

### 4. Lookup Tables

#### Get Lookup Table
Returns field mappings for form variables.

```http
GET /lookup-table
```

**Response 200 OK**
```json
[
  {
    "fieldName": "genetic_evidence",
    "displayName": "Genetic Evidence",
    "section": "target_validation",
    "weight": 0.4,
    "dataType": "integer"
  },
  {
    "fieldName": "pathway_understanding",
    "displayName": "Pathway Understanding",
    "section": "target_validation",
    "weight": 0.3,
    "dataType": "integer"
  },
  {
    "fieldName": "clinical_relevance",
    "displayName": "Clinical Relevance",
    "section": "clinical_assessment",
    "weight": 0.5,
    "dataType": "string"
  }
]
```

---

## Scoring Algorithm

The backend must implement the same scoring methodology as the R Shiny version:

### Geometric Mean Calculation

**Python Example:**
```python
import numpy as np

def geometric_mean(values):
    """Calculate geometric mean, matching R implementation"""
    non_zero = [v for v in values if v > 0]
    if len(non_zero) == 0:
        return 0
    return np.exp(np.mean(np.log(non_zero)))
```

**R Original:**
```r
geometric_mean <- function(x) {
  exp(mean(log(x[x > 0])))
}
```

### Overall Score Calculation

1. Calculate geometric mean for each variable across all reviewers
2. Calculate geometric mean for each section from variable means
3. Calculate overall score from section means (with weights if applicable)
4. Apply clinical multiplier: `final_score = overall_score * clinical_multiplier`

### Clinical Multiplier

Determined by specific form field values (e.g., clinical stage, target validation level).
Configuration should match R implementation's `append_clinical_to_submission()` function.

## Error Responses

### Standard Error Format
```json
{
  "error": "Error message",
  "code": "ERROR_CODE",
  "details": {
    "field": "additional context"
  }
}
```

### Common HTTP Status Codes
- `200 OK`: Successful request
- `201 Created`: Resource created successfully
- `400 Bad Request`: Invalid request data
- `401 Unauthorized`: Authentication required
- `403 Forbidden`: Insufficient permissions
- `404 Not Found`: Resource not found
- `500 Internal Server Error`: Server error

## Rate Limiting
- **Limit**: 100 requests per minute per user
- **Headers**: 
  - `X-RateLimit-Limit`: Maximum requests allowed
  - `X-RateLimit-Remaining`: Requests remaining
  - `X-RateLimit-Reset`: Time when limit resets (Unix timestamp)

## Implementation Notes

### Synapse Integration
The backend should use the Synapse Python client:

```python
import synapseclient

syn = synapseclient.Synapse()
# Use OAuth token from frontend
syn.credentials.access_token = oauth_token

# Example: Query submissions table
submissions = syn.tableQuery("SELECT * FROM syn12345678")
```

### Caching Strategy
Recommended caching for:
- Lookup table: 1 hour
- Submissions list: 5 minutes
- Individual submission: 1 minute
- Scores: No caching (always fresh)

### Data Validation
- Scores must be integers 1-5
- Required fields must be present
- Validate Synapse user permissions before write operations

## Testing

### Example cURL Requests

**Get Submissions:**
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
     http://localhost:3000/api/submissions
```

**Get Summarized Scores:**
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
     http://localhost:3000/api/scores/summarized/242
```

**Submit Score:**
```bash
curl -X POST \
     -H "Authorization: Bearer YOUR_TOKEN" \
     -H "Content-Type: application/json" \
     -d '{"submissionId":"242","sectionName":"target_validation","variableName":"genetic_evidence","score":4}' \
     http://localhost:3000/api/scores
```

## Version History
- v1.0 (2024-12-08): Initial API specification for Angular migration

