# View Summarized Scores Tab - RShiny Implementation

## Summary
Updated the "View Summarized Scores" tab to match the RShiny app functionality and layout based on the provided screenshots and CSV data.

## Changes Made

### 1. Data Models (`src/app/models/model.ts`)
- **Updated `SummarizedScore` interface**: Added fields for `reviewedOverallScore`, `internalComments`, and `externalComments`
- **Enhanced `SectionScore` interface**: Added RShiny-specific display fields:
  - `gammaValues`: Array of weight values for variables in the section
  - `allScorers`: List of all scorer names
  - `hasComments`: Boolean flag for comment indicator
  - `itemCount`: Number of variable-scorer combinations
- **Updated `VariableScore` interface**: Added `gamma` field for variable weights
- **Enhanced `ReviewerScore` interface**: Added `comments`, `species`, and `gamma` fields
- **New `SectionScoreEntry` interface**: Represents individual score entries from `secTable.csv`

### 2. Backend API (`example-backend/app.py`)
- **New data loading functions**:
  - `load_submissions()`: Loads from `data/subTable.csv`
  - `load_section_scores()`: Loads from `data/secTable.csv` for a specific submission
  - `group_scores_by_section()`: Groups steps with `[N]` notation (e.g., "PK In Vivo [1-4]" → "PK In Vivo")
- **Updated `/api/submissions` endpoint**: Returns real data from CSV files
- **Updated `/api/scores/summarized/<submission_id>` endpoint**: Returns data structured for RShiny-style table display with:
  - Section-level aggregation
  - Gamma values per section
  - List of all scorers per section
  - Individual variable-scorer detail rows
  - Overall calculated scores
  - Reviewed scores and comments from submission table

### 3. View Scores Component (`src/app/components/view-scores/`)

#### TypeScript (`view-scores.component.ts`)
- **Removed** complex nested expansion state (`expandedVariables`)
- **Added** search functionality:
  - `searchTerm`: Stores current search input
  - `filteredSections`: Filtered section data based on search
  - `applySearch()`: Filters sections by name, scorer, or variable content
  - `onSearchChange()`: Triggers search on input change
- **Added** refresh functionality:
  - `refreshData()`: Reloads current submission or submission list
- **Added** submit functionality:
  - `submitReview()`: Submits reviewed overall score and comments (mock implementation, needs backend integration)
- **Updated** `formatScore()`: Better handling of various score ranges and precision
- **Simplified** expand/collapse to work with single-level sections only

#### HTML Template (`view-scores.component.html`)
**Complete redesign to match RShiny layout:**

1. **Header Section**:
   - Submission dropdown with label "Select submission"
   - Clean, simple layout

2. **Action Buttons Row**:
   - Expand All
   - Collapse All
   - Refresh Data

3. **Search Box**:
   - Full-width search field for filtering sections

4. **Scores Table**:
   - Columns: Section | Gamma | Score | Scorer(s) | Species | Comments
   - Expandable section rows showing:
     - **Section header row**: Aggregated gamma values, overall section score, all scorers, comment indicator
     - **Detail rows** (when expanded): Individual variable-scorer combinations with specific scores, comments, and species info
   - "No rows found" message when no data

5. **Bottom Section** (Overall Scores and Comments):
   - **Calculated Overall Score**: Read-only field showing calculated score
   - **Reviewed Overall Score**: Editable number input
   - **Internal Comments**: Textarea with 500 character limit
   - **External Comments**: Textarea with 500 character limit
   - **Submit** button

#### SCSS Styles (`view-scores.component.scss`)
**New styles matching RShiny table aesthetics:**
- Clean, professional table layout with borders and hover effects
- Section header rows with expand/collapse indicators
- Indented detail rows under expanded sections
- Styled form fields for scores and comments
- Responsive design for mobile devices
- Grid layout for bottom section
- Proper spacing and typography

## Data Structure

### CSV Files Used
1. **`data/subTable.csv`**: Submission-level data
   - Columns: `ROW_ID`, `ROW_VERSION`, `form_data_id`, `submission`, `scorer`, `overall_score`, `internal_comment`, `external_comment`

2. **`data/secTable.csv`**: Section/variable-level scores
   - Columns: `ROW_ID`, `ROW_VERSION`, `form_data_id`, `submission`, `step`, `scorer`, `score`, `comments`, `species`

### Data Flow
1. User selects submission from dropdown
2. Backend loads section scores from `secTable.csv` for that `form_data_id`
3. Backend groups steps into sections (e.g., "PK In Vivo [1]", "PK In Vivo [2]" → "PK In Vivo" section)
4. Frontend displays:
   - Each section as an expandable row
   - Summary row with all gamma values and aggregated score
   - Detail rows for each variable-scorer combination when expanded
5. User can:
   - Search to filter sections
   - Expand/collapse sections
   - Edit reviewed score and comments
   - Submit review (currently mock, needs Synapse integration)

## Differences from Original RShiny App

### Implemented ✅
- Table-based layout instead of card-based
- Expandable sections with summary and detail rows
- Search functionality
- Expand All / Collapse All / Refresh Data buttons
- Calculated and Reviewed overall score fields
- Internal and External comments with character limits
- Submit button
- Data loading from CSV files

### To Be Implemented 🔄
- **Gamma values from lookup table**: Currently using mock value (0.85) - needs actual lookup table integration
- **Synapse integration**: Backend uses CSV files instead of Synapse API
- **Submit functionality**: Currently shows alert - needs actual API call to save to Synapse
- **Authentication**: Not implemented yet - needs Synapse OAuth
- **Scorer name resolution**: Currently using "Reviewer XXXX" format - needs actual name lookup
- **Comment indicators**: "..." shown when comments exist - could add tooltip/modal to view all comments

## UI Comparison

### Before (Card-based layout)
- Material Design cards with nested expansion panels
- Hierarchical: Section → Variable → Reviewer scores
- More visual weight, more spacing
- Good for detailed exploration

### After (RShiny-style table)
- Clean table with expandable rows
- Flat structure: Section → Detail rows
- More compact, data-dense
- Better for quick scanning and comparison
- Matches the familiar RShiny interface users expect

## Testing

To test the implementation:

1. **Start the backend**:
   ```bash
   cd example-backend
   python3 app.py
   ```

2. **Start the Angular app**:
   ```bash
   ng serve
   ```

3. **Navigate to the app**: `http://localhost:4200`

4. **Test scenarios**:
   - Select "TestA" from dropdown → Should see sections with scores
   - Click section row → Should expand to show detail rows
   - Use search box → Should filter sections
   - Click Expand All → All sections expand
   - Edit reviewed score and comments → Values should update
   - Click Submit → Should show alert (mock)

## Next Steps

1. **Integrate lookup table**: Load gamma/weight values from actual lookup table
2. **Connect to Synapse**: Replace CSV loading with Synapse API calls
3. **Implement authentication**: Add Synapse OAuth
4. **Implement submit**: Save reviewed scores and comments to Synapse
5. **Add comment viewing**: Modal or tooltip to view full comments when "..." is clicked
6. **Load reviewer names**: Resolve reviewer IDs to actual names from Synapse
7. **Add validation**: Ensure reviewed scores are within valid range
8. **Add error handling**: Better user feedback for errors

