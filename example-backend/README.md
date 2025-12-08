# STOP-AD Backend API - Python Flask Example

This is a simple Python Flask backend that provides the REST API for the Angular frontend.

## Setup (Using Conda - as you're familiar with!)

```bash
# 1. Create conda environment
conda create -n stopad-api python=3.11
conda activate stopad-api

# 2. Install dependencies
pip install -r requirements.txt

# 3. Run the server
python app.py
```

The API will be available at: **http://localhost:3000**

## Running Both Frontend and Backend

**Terminal 1 - Backend (Python/Flask):**
```bash
cd /Users/bsaldana/Documents/git_repos/stop-ad-v2/example-backend
conda activate stopad-api
python app.py
```

**Terminal 2 - Frontend (Angular):**
```bash
cd /Users/bsaldana/Documents/git_repos/stop-ad-v2
ng serve
```

Then open your browser to: **http://localhost:4200**

## Current Status

This is a **mock backend** with sample data. It needs to be enhanced with:

- [ ] Real Synapse API integration
- [ ] OAuth authentication
- [ ] Database for storing reviews
- [ ] Geometric mean calculations from real data
- [ ] Clinical multiplier logic

## API Endpoints

See `BACKEND_API_SPEC.md` in the main project for full documentation.

### Available Endpoints:

- `GET /api/submissions` - Get all submissions
- `GET /api/scores/summarized/:id` - Get summarized scores
- `POST /api/scores` - Submit a score
- `GET /api/auth/status` - Check auth status
- `GET /api/auth/permissions` - Check permissions
- `GET /api/lookup-table` - Get field mappings

## Next Steps

1. Set up Synapse authentication
2. Query real submission data from Synapse tables
3. Implement geometric mean calculations
4. Add proper error handling
5. Deploy to production server

