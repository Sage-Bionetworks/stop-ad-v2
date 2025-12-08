"""
STOP-AD Backend API - Python Flask Example
This is a simple example backend for the Angular frontend.
Loads data from CSV files to match RShiny implementation.
"""

from flask import Flask, jsonify, request
from flask_cors import CORS
from datetime import datetime
import math
import csv
import os
from collections import defaultdict

app = Flask(__name__)
CORS(app)  # Enable CORS for Angular frontend

# TODO: Initialize Synapse client
# import synapseclient
# syn = synapseclient.Synapse()
# syn.login()  # Or use OAuth token

# Path to data files
DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'data')
SUB_TABLE_PATH = os.path.join(DATA_DIR, 'subTable.csv')
SEC_TABLE_PATH = os.path.join(DATA_DIR, 'secTable.csv')


def geometric_mean(values):
    """
    Calculate geometric mean matching R implementation:
    geometric_mean <- function(x) { exp(mean(log(x[x > 0]))) }
    """
    non_zero = [v for v in values if v > 0]
    if len(non_zero) == 0:
        return 0
    log_sum = sum(math.log(v) for v in non_zero)
    return math.exp(log_sum / len(non_zero))


def load_submissions():
    """Load submissions from subTable.csv"""
    submissions = []
    try:
        with open(SUB_TABLE_PATH, 'r') as f:
            reader = csv.DictReader(f)
            for row in reader:
                submissions.append({
                    'submissionId': row['form_data_id'],
                    'submissionName': row['submission'],
                    'submitterId': row['scorer'],
                    'submitterName': f"Reviewer {row['scorer'][-4:]}",
                    'submissionDate': '2024-12-01T10:30:00Z',  # Mock date
                    'status': 'reviewed',
                    'overallScore': float(row['overall_score']) if row['overall_score'] else 0
                })
    except FileNotFoundError:
        print(f"Warning: {SUB_TABLE_PATH} not found, using empty list")
    
    # Deduplicate by submissionId
    unique_submissions = {}
    for sub in submissions:
        if sub['submissionId'] not in unique_submissions:
            unique_submissions[sub['submissionId']] = sub
    
    return list(unique_submissions.values())


def load_section_scores(submission_id):
    """Load section scores from secTable.csv for a specific submission"""
    scores = []
    try:
        with open(SEC_TABLE_PATH, 'r') as f:
            reader = csv.DictReader(f)
            for row in reader:
                if row['form_data_id'] == submission_id:
                    score_val = float(row['score']) if row['score'] and row['score'] != '-1' else 0
                    scores.append({
                        'formDataId': row['form_data_id'],
                        'submission': row['submission'],
                        'step': row['step'],
                        'scorer': row['scorer'],
                        'scorerName': f"Reviewer {row['scorer'][-4:]}",  # Mock name
                        'score': score_val,
                        'comments': row.get('comments', ''),
                        'species': row.get('species', 'N/A'),
                        'gamma': 0.85  # Mock gamma value - should come from lookup table
                    })
    except FileNotFoundError:
        print(f"Warning: {SEC_TABLE_PATH} not found")
    
    return scores


def group_scores_by_section(scores):
    """
    Group individual score entries by section.
    Steps with [N] notation are grouped together (e.g., "PK In Vivo [1]" -> "PK In Vivo")
    """
    sections = defaultdict(list)
    
    for score in scores:
        step = score['step']
        # Extract base section name (remove [N] if present)
        if '[' in step:
            section_name = step[:step.index('[')].strip()
        else:
            section_name = step
        
        sections[section_name].append(score)
    
    return sections


@app.route('/api/submissions', methods=['GET'])
def get_submissions():
    """
    Get all submissions available for scoring.
    Loads from subTable.csv (or Synapse in production)
    """
    # TODO: Replace with real Synapse query in production
    # query = "SELECT * FROM syn12345678 WHERE status='pending_review'"
    # results = syn.tableQuery(query)
    # submissions = results.asDataFrame().to_dict('records')
    
    submissions = load_submissions()
    return jsonify(submissions)


@app.route('/api/scores/summarized/<submission_id>', methods=['GET'])
def get_summarized_scores(submission_id):
    """
    Get summarized scores for a specific submission.
    Implements logic from R functions:
    - pull_reviews_table()
    - calculate_submission_score()
    
    Returns data structured for RShiny-style table display
    """
    # Load raw scores from secTable.csv
    raw_scores = load_section_scores(submission_id)
    
    if not raw_scores:
        return jsonify({'error': 'No scores found for submission'}), 404
    
    # Group by section
    sections_dict = group_scores_by_section(raw_scores)
    
    # Build section scores array
    section_scores = []
    all_scores_for_overall = []
    all_scorers = set()
    
    for section_name, score_entries in sections_dict.items():
        # Extract all scores and scorers for this section
        section_score_values = [s['score'] for s in score_entries if s['score'] > 0]
        section_scorers = list(set([s['scorerName'] for s in score_entries]))
        section_gammas = list(set([s['gamma'] for s in score_entries]))
        
        all_scorers.update(section_scorers)
        all_scores_for_overall.extend(section_score_values)
        
        # Calculate section geometric mean
        section_geo_mean = geometric_mean(section_score_values) if section_score_values else 0
        
        # Build variable scores (for expandable detail rows)
        variable_scores = []
        for score_entry in score_entries:
            variable_scores.append({
                'variableName': score_entry['step'],
                'variableDisplayName': score_entry['step'],
                'score': score_entry['score'],
                'gamma': score_entry['gamma'],
                'reviewerScore': {
                    'reviewerId': score_entry['scorer'],
                    'reviewerName': score_entry['scorerName'],
                    'score': score_entry['score'],
                    'comments': score_entry['comments'],
                    'species': score_entry['species']
                }
            })
        
        # Check if any entries have comments
        has_comments = any(s.get('comments') for s in score_entries)
        
        section_scores.append({
            'sectionName': section_name,
            'sectionDisplayName': section_name,
            'geometricMean': section_geo_mean,
            'gammaValues': section_gammas,
            'allScorers': section_scorers,
            'hasComments': has_comments,
            'itemCount': len(score_entries),
            'variableScores': variable_scores,
            'reviewerScores': []  # Not used in RShiny-style display
        })
    
    # Calculate overall score
    overall_score = geometric_mean(all_scores_for_overall) if all_scores_for_overall else 0
    
    # Get submission name
    submission_name = raw_scores[0]['submission'] if raw_scores else 'Unknown'
    
    # Load submission-level data
    try:
        with open(SUB_TABLE_PATH, 'r') as f:
            reader = csv.DictReader(f)
            for row in reader:
                if row['form_data_id'] == submission_id:
                    result = {
                        'submissionId': submission_id,
                        'submissionName': submission_name,
                        'overallScore': overall_score,
                        'reviewCount': len(all_scorers),
                        'lastReviewed': '2024-12-05T16:45:00Z',  # Mock
                        'sectionScores': section_scores,
                        'reviewedOverallScore': float(row['overall_score']) if row['overall_score'] else 0,
                        'internalComments': row.get('internal_comment', ''),
                        'externalComments': row.get('external_comment', '')
                    }
                    return jsonify(result)
    except FileNotFoundError:
        pass
    
    # Return without submission-level data if not found
    return jsonify({
        'submissionId': submission_id,
        'submissionName': submission_name,
        'overallScore': overall_score,
        'reviewCount': len(all_scorers),
        'lastReviewed': '2024-12-05T16:45:00Z',
        'sectionScores': section_scores,
        'reviewedOverallScore': 0,
        'internalComments': '',
        'externalComments': ''
    })


@app.route('/api/scores/detailed/<submission_id>', methods=['GET'])
def get_detailed_scores(submission_id):
    """Get detailed individual scores for a submission"""
    # TODO: Fetch from Synapse
    return jsonify([])


@app.route('/api/scores', methods=['POST'])
def submit_score():
    """Submit or update a review score"""
    data = request.get_json()
    
    # Validate required fields
    required_fields = ['submissionId', 'sectionName', 'variableName', 'score']
    if not all(field in data for field in required_fields):
        return jsonify({'error': 'Missing required fields'}), 400
    
    # Validate score range
    if not (1 <= data['score'] <= 5):
        return jsonify({'error': 'Score must be between 1 and 5'}), 400
    
    # TODO: Save to Synapse
    # TODO: Verify user is Certified User
    
    return jsonify(data), 201


@app.route('/api/scores/review/<submission_id>', methods=['PUT'])
def update_review(submission_id):
    """Update reviewed overall score and comments for a submission"""
    data = request.get_json()
    
    # TODO: Save to Synapse subTable
    # This should update the overall_score, internal_comment, and external_comment fields
    # in the submission table for the current reviewer
    
    print(f"Updating review for submission {submission_id}:")
    print(f"  Reviewed Score: {data.get('reviewedOverallScore')}")
    print(f"  Internal Comments: {data.get('internalComments')}")
    print(f"  External Comments: {data.get('externalComments')}")
    
    return jsonify({
        'success': True,
        'submissionId': submission_id,
        'message': 'Review updated successfully'
    }), 200


@app.route('/api/lookup-table', methods=['GET'])
def get_lookup_table():
    """Get form field mappings"""
    # TODO: Load from Synapse or static file
    lookup_table = [
        {
            'fieldName': 'genetic_evidence',
            'displayName': 'Genetic Evidence',
            'section': 'target_validation',
            'weight': 0.4,
            'dataType': 'integer'
        },
        {
            'fieldName': 'pathway_understanding',
            'displayName': 'Pathway Understanding',
            'section': 'target_validation',
            'weight': 0.3,
            'dataType': 'integer'
        }
    ]
    return jsonify(lookup_table)


@app.route('/api/auth/status', methods=['GET'])
def auth_status():
    """Check authentication status"""
    # TODO: Verify Synapse OAuth token
    # For now, return mock data
    return jsonify({
        'authenticated': True,
        'userId': '3350396',
        'username': 'testuser',
        'displayName': 'Test User'
    })


@app.route('/api/auth/permissions', methods=['GET'])
def check_permissions():
    """Check user permissions"""
    # TODO: Check Synapse team membership and certification
    return jsonify({
        'canView': True,
        'canEdit': True,
        'isCertified': True,
        'isReviewer': True,
        'teams': ['3403721']  # STOP-AD_Reviewers team ID
    })


@app.route('/api/scores/download/<submission_id>', methods=['GET'])
def download_scores_csv(submission_id):
    """Download scores as CSV"""
    # TODO: Generate CSV from scores
    import io
    import csv
    
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(['submissionId', 'sectionName', 'variableName', 'score', 'reviewerName'])
    # Add mock data
    writer.writerow([submission_id, 'target_validation', 'genetic_evidence', '4', 'Dr. Alice Brown'])
    
    csv_data = output.getvalue()
    
    from flask import Response
    return Response(
        csv_data,
        mimetype='text/csv',
        headers={'Content-Disposition': f'attachment; filename=scores_{submission_id}.csv'}
    )


if __name__ == '__main__':
    print("🚀 STOP-AD Backend API starting...")
    print("📍 Running on: http://localhost:3000")
    print("📝 API endpoints:")
    print("   GET  /api/submissions")
    print("   GET  /api/scores/summarized/<id>")
    print("   POST /api/scores")
    print("   GET  /api/auth/status")
    print("\n✨ Ready to serve Angular frontend!")
    
    app.run(host='0.0.0.0', port=3000, debug=True)

