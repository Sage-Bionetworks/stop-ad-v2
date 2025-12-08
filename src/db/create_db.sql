-- ============================================================================
-- Submission Table
-- ============================================================================
CREATE TABLE IF NOT EXISTS submission (
form_data_id INTEGER PRIMARY KEY,
submission_syn_id VARCHAR(255) NOT NULL UNIQUE,
submission_title VARCHAR(500),
created TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
updated TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
created_by INTEGER NOT NULL,
updated_by INTEGER NOT NULL,
INDEX idx_submission_syn_id (submission_syn_id),
INDEX idx_created (created),
INDEX idx_updated (updated)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- Submission Round Table
-- ============================================================================
CREATE TABLE IF NOT EXISTS submission_round (
form_data_id INTEGER NOT NULL,
submission_number INTEGER NOT NULL,
round_status ENUM('waiting_for_review', 'accepted', 'rejected') NOT NULL DEFAULT 'waiting_for_review',
round_created TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
round_finalized TIMESTAMP NULL,
PRIMARY KEY (form_data_id, submission_number),
CONSTRAINT fk_submission_round_form_data_id
    FOREIGN KEY (form_data_id)
    REFERENCES submission(form_data_id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
CONSTRAINT check_round_finalized_status CHECK (
    (round_status = 'waiting_for_review' AND round_finalized IS NULL) OR
    (round_status IN ('accepted', 'rejected') AND round_finalized IS NOT NULL)
),
INDEX idx_round_status (round_status),
INDEX idx_round_created (round_created),
INDEX idx_round_finalized (round_finalized)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- Submission Score Table (Team-level scores)
-- ============================================================================
CREATE TABLE IF NOT EXISTS submission_score (
form_data_id INTEGER NOT NULL,
submission_number INTEGER NOT NULL,
recorded_by INTEGER NOT NULL,
last_modified TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
calculated_overall_score DECIMAL(6,5) UNSIGNED,
reviewed_overall_score DECIMAL(6,5) UNSIGNED,
internal_comments TEXT,
external_comments TEXT,
PRIMARY KEY (form_data_id, submission_number),
CONSTRAINT fk_submission_score_round
    FOREIGN KEY (form_data_id, submission_number)
    REFERENCES submission_round(form_data_id, submission_number)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
CONSTRAINT check_calculated_score_range CHECK (
    calculated_overall_score IS NULL OR
    (calculated_overall_score >= 0 AND calculated_overall_score <= 1)
),
CONSTRAINT check_reviewed_score_range CHECK (
    reviewed_overall_score IS NULL OR
    (reviewed_overall_score >= 0 AND reviewed_overall_score <= 1)
),
INDEX idx_recorded_by (recorded_by),
INDEX idx_last_modified (last_modified)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- Reviewer Score Table (Individual reviewer scores)
-- ============================================================================
CREATE TABLE IF NOT EXISTS reviewer_score (
form_data_id INTEGER NOT NULL,
submission_number INTEGER NOT NULL,
reviewer_id INTEGER NOT NULL,
section VARCHAR(255) NOT NULL,
last_modified TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
score DECIMAL(3,2) NOT NULL,
comments TEXT,
species ENUM('across', 'within', 'not_applicable') NOT NULL,
PRIMARY KEY (form_data_id, submission_number, reviewer_id, section),
CONSTRAINT fk_reviewer_score_round
    FOREIGN KEY (form_data_id, submission_number)
    REFERENCES submission_round(form_data_id, submission_number)
    ON DELETE CASCADE
    ON UPDATE CASCADE,

CONSTRAINT check_score_range CHECK (
    score >= 0 AND score <= 1
),
INDEX idx_reviewer_id (reviewer_id),
INDEX idx_section (section),
INDEX idx_last_modified (last_modified),
INDEX idx_species (species)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

