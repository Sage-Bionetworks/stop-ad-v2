# View Summarized Scores Tab - Usage Guide

## Overview
The "View Summarized Scores" tab displays aggregated scores for compound submissions in a format matching the RShiny application. This guide explains how to use the interface.

## Getting Started

### Prerequisites
1. Backend server running on `http://localhost:3000`
2. CSV data files in `data/` directory:
   - `subTable.csv` - Submission-level data
   - `secTable.csv` - Section/variable scores

### Starting the Application

**Terminal 1 - Start Backend:**
```bash
cd example-backend
python3 app.py
```

**Terminal 2 - Start Frontend:**
```bash
ng serve
```

**Open Browser:**
Navigate to `http://localhost:4200` and go to the "View summarized scores" tab.

## Interface Components

### 1. Submission Selector
- **Location**: Top of the page
- **Purpose**: Select which compound submission to view scores for
- **Usage**: Click the dropdown and select a submission (e.g., "TestA", "TestB")

### 2. Action Buttons
Three buttons for controlling the view:
- **Expand All**: Opens all section rows to show detail
- **Collapse All**: Closes all section rows
- **Refresh Data**: Reloads data from the backend

### 3. Search Box
- **Purpose**: Filter sections by keyword
- **Searches**: Section names, scorer names, variables, and comments
- **Usage**: Type to filter; clear to show all

### 4. Scores Table

#### Table Columns
| Column | Description | Example |
|--------|-------------|---------|
| **Section** | Name of the scoring section with item count | "Naming (5)" |
| **Gamma** | Weight values for variables in this section | "0.85, 1" |
| **Score** | Calculated geometric mean score | "0.88" |
| **Scorer(s)** | Names of all reviewers who scored this section | "rizzos, cbernabe" |
| **Species** | Species information (mostly N/A) | "N/A" |
| **Comments** | Indicator if comments exist | "..." |

#### Section Rows
Each section displays as a collapsible row:
- **▶ Icon**: Collapsed (click to expand)
- **▼ Icon**: Expanded (click to collapse)
- **Section Name (count)**: e.g., "Naming (5)" means 5 variable-scorer entries
- **Summary data**: Aggregated across all variables and scorers

#### Detail Rows
When a section is expanded, individual rows show:
- Each variable scored by each reviewer
- Specific gamma value for that variable
- Specific score given by that reviewer
- Comments and species info for that entry

### 5. Overall Scores Section

Located at the bottom of the page:

#### Calculated Overall Score
- **Read-only** field
- Shows the geometric mean of all scores
- Automatically calculated from section scores

#### Reviewed Overall Score
- **Editable** field
- Allows reviewer to enter their final assessed score
- Can differ from calculated score based on reviewer judgment

#### Internal Comments
- **Editable** textarea
- 500 character limit
- For internal team communication
- Not shared with submitter

#### External Comments
- **Editable** textarea
- 500 character limit
- Shared with the compound submitter
- Should be professional and constructive

#### Submit Button
- Saves the reviewed score and comments
- Currently shows confirmation alert (mock)
- Will integrate with Synapse in production

## Workflow Example

### Reviewing a Submission

1. **Select Submission**
   ```
   Click dropdown → Select "TestA"
   ```

2. **Review Sections**
   ```
   Table shows:
   ▶ Naming (2)          0.85    0.47    Reviewer 0604, Reviewer 7115    N/A
   ▶ Measurements (2)    0.85    0.25    Reviewer 0604, Reviewer 7115    N/A
   ▶ Basic Data (2)      0.85    0.85    Reviewer 0604, Reviewer 7115    N/A
   ...
   ```

3. **Expand Section for Details**
   ```
   Click "Naming (2)" row:
   ▼ Naming (2)          0.85    0.47    Reviewer 0604, Reviewer 7115    N/A
                         0.85    0.1     Reviewer 7115                   N/A
                         0.85    -1      Reviewer 0604                   N/A
   ```

4. **Search for Specific Content**
   ```
   Type "PK In Vivo" in search → Only PK sections show
   Type "cbernabe" → Only sections scored by cbernabe
   ```

5. **Review Overall Score**
   ```
   Calculated Overall Score: 0.164276770577561
   ```

6. **Enter Reviewed Score**
   ```
   Type in "Reviewed Overall Score": 0.50
   ```

7. **Add Comments**
   ```
   Internal Comments: "Needs additional PK data"
   External Comments: "Please provide more detailed pharmacokinetic studies"
   ```

8. **Submit Review**
   ```
   Click "Submit" button
   → Alert shows: "Review submitted successfully!"
   ```

## Understanding the Data

### Score Ranges
- **Negative scores** (e.g., -1): No data provided or not applicable
- **0**: None/insufficient data
- **0.1 - 1**: Progressive quality scale
- Scores are combined using **geometric mean**

### Section Grouping
Variables with `[N]` notation are grouped:
- "PK In Vivo [1]", "PK In Vivo [2]", "PK In Vivo [3]", "PK In Vivo [4]"
- All grouped under → "PK In Vivo" section

### Gamma Values
- Represent the weight/importance of each variable
- Used in scoring calculations
- Currently mock value (0.85) - will come from lookup table in production

## Tips and Best Practices

### Efficient Review
1. Use **Expand All** for comprehensive review
2. Use **Search** to quickly find specific sections
3. Review detail rows to understand score variance between reviewers

### Score Interpretation
- Look at both calculated and individual reviewer scores
- Check for outliers or disagreements between reviewers
- Read comments to understand reasoning

### Providing Feedback
- **Internal Comments**: Note discrepancies, questions for team
- **External Comments**: Constructive feedback for submitter
- Be specific about what additional data or improvements are needed

## Keyboard Shortcuts
- **Tab**: Navigate between fields
- **Enter** (in search): Apply filter
- **Escape** (in search): Clear filter (future enhancement)

## Troubleshooting

### "No rows found"
- **Cause**: No submission selected or no scores for selected submission
- **Solution**: Select a different submission from dropdown

### Search returns nothing
- **Cause**: No sections match search term
- **Solution**: Clear search or try different terms

### Backend connection error
- **Cause**: Backend server not running
- **Solution**: Start backend with `python3 app.py` in `example-backend/` directory

### Data not loading
- **Cause**: CSV files not found
- **Solution**: Ensure `data/subTable.csv` and `data/secTable.csv` exist

## Future Enhancements

- Real-time collaboration (multiple reviewers simultaneously)
- Comment threading/discussions
- Export to PDF for reporting
- Score history and audit trail
- Integration with Synapse authentication
- Automated notifications when reviews are submitted

