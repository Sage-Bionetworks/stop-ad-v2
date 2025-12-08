"""
STOP-AD Backend API - Python Flask Example
This is a simple example backend for the Angular frontend.
"""

from flask import Flask, jsonify, request
from flask_cors import CORS
from datetime import datetime
import math

app = Flask(__name__)
CORS(app)  # Enable CORS for Angular frontend

# TODO: Initialize Synapse client
# import synapseclient
# syn = synapseclient.Synapse()
# syn.login()  # Or use OAuth token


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


# Mock data for testing (replace with real Synapse queries)
MOCK_SUBMISSIONS = [
    {
        'submissionId': '242',
        'submissionName': 'Compound XYZ-123',
        'submitterId': '3350396',
        'submitterName': 'Dr. Jane Smith',
        'submissionDate': '2024-12-01T10:30:00Z',
        'status': 'pending_review',
        'compoundName': 'XYZ-123',
        'targetName': 'APP',
        'clinicalMultiplier': 1.5
    },
    {
        'submissionId': '243',
        'submissionName': 'Compound ABC-456',
        'submitterId': '3350397',
        'submitterName': 'Dr. Bob Johnson',
        'submissionDate': '2024-12-02T14:20:00Z',
        'status': 'reviewed',
        'compoundName': 'ABC-456',
        'targetName': 'BACE1',
        'clinicalMultiplier': 1.2
    }
]

MOCK_SCORES = {
    '242': {
        'submissionId': '242',
        'submissionName': 'Compound XYZ-123',
        'overallScore': 3.87,
        'reviewCount': 3,
        'lastReviewed': '2024-12-05T16:45:00Z',
        'clinicalMultiplier': 1.5,
        'sectionScores': [
            {
                'sectionName': 'target_validation',
                'sectionDisplayName': 'Target Validation',
                'geometricMean': 4.12,
                'weight': 0.3,
                'variableScores': [
                    {
                        'variableName': 'genetic_evidence',
                        'variableDisplayName': 'Genetic Evidence',
                        'geometricMean': 4.5,
                        'scores': [4, 5, 5],
                        'weight': 0.4,
                        'reviewerScores': [
                            {'reviewerId': '3350398', 'reviewerName': 'Dr. Alice Brown', 'score': 4},
                            {'reviewerId': '3350399', 'reviewerName': 'Dr. Charlie Davis', 'score': 5},
                            {'reviewerId': '3350400', 'reviewerName': 'Dr. Eve Wilson', 'score': 5}
                        ]
                    },
                    {
                        'variableName': 'pathway_understanding',
                        'variableDisplayName': 'Pathway Understanding',
                        'geometricMean': 3.8,
                        'scores': [3, 4, 4],
                        'weight': 0.3,
                        'reviewerScores': [
                            {'reviewerId': '3350398', 'reviewerName': 'Dr. Alice Brown', 'score': 3},
                            {'reviewerId': '3350399', 'reviewerName': 'Dr. Charlie Davis', 'score': 4},
                            {'reviewerId': '3350400', 'reviewerName': 'Dr. Eve Wilson', 'score': 4}
                        ]
                    }
                ],
                'reviewerScores': [
                    {'reviewerId': '3350398', 'reviewerName': 'Dr. Alice Brown', 'geometricMean': 3.9},
                    {'reviewerId': '3350399', 'reviewerName': 'Dr. Charlie Davis', 'geometricMean': 4.2},
                    {'reviewerId': '3350400', 'reviewerName': 'Dr. Eve Wilson', 'geometricMean': 4.3}
                ]
            }
        ]
    }
}


@app.route('/api/submissions', methods=['GET'])
def get_submissions():
    """
    Get all submissions available for scoring.
    TODO: Replace with real Synapse query
    """
    # Example Synapse query (commented out):
    # query = "SELECT * FROM syn12345678 WHERE status='pending_review'"
    # results = syn.tableQuery(query)
    # submissions = results.asDataFrame().to_dict('records')
    
    return jsonify(MOCK_SUBMISSIONS)


@app.route('/api/scores/summarized/<submission_id>', methods=['GET'])
def get_summarized_scores(submission_id):
    """
    Get summarized scores for a specific submission.
    Implements logic from R functions:
    - pull_reviews_table()
    - calculate_submission_score()
    """
    if submission_id not in MOCK_SCORES:
        return jsonify({'error': 'No scores found for submission'}), 404
    
    # TODO: Fetch real reviews from Synapse
    # TODO: Calculate geometric means
    # TODO: Apply clinical multiplier
    
    return jsonify(MOCK_SCORES[submission_id])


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

