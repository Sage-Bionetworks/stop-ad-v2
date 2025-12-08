import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil, finalize } from 'rxjs/operators';
import { ScoreService } from '../../services/score.service';
import { 
  Submission, 
  SummarizedScore, 
  SectionScore,
  VariableScore 
} from '../../models/model';

/**
 * View Summarized Scores Component
 * 
 * This component displays aggregated scores for compound submissions.
 * It replicates functionality from the R Shiny "View summarized scores" tab.
 * 
 * Features:
 * - Select submission from dropdown
 * - Display overall score with metadata
 * - Show section scores with expandable details
 * - Display variable-level scores and reviewer breakdowns
 * - Export scores to CSV
 * - Color-coded score visualization (traffic light system)
 * 
 * Scoring Methodology (from R implementation):
 * - Individual reviewer scores are aggregated using geometric mean
 * - Sections aggregate variable geometric means
 * - Overall score may include clinical multiplier
 * - Score ranges: 1-5 scale (5 = highest/best)
 */
@Component({
  selector: 'app-view-scores',
  templateUrl: './view-scores.component.html',
  styleUrls: ['./view-scores.component.scss']
})
export class ViewScoresComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  
  // Data
  submissions: Submission[] = [];
  selectedSubmissionId: string | null = null;
  summarizedScore: SummarizedScore | null = null;
  
  // UI State
  loading = false;
  error: string | null = null;
  
  // Display options
  expandedSections: Set<string> = new Set();
  expandedVariables: Set<string> = new Set();
  showReviewerDetails = false;
  
  // Table display columns
  displayedSectionColumns: string[] = ['sectionName', 'geometricMean', 'actions'];
  displayedVariableColumns: string[] = ['variableName', 'geometricMean', 'scores', 'actions'];

  constructor(private scoreService: ScoreService) {}

  ngOnInit(): void {
    this.loadSubmissions();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Load all submissions from Synapse
   * Corresponds to get_submissions() in R implementation
   */
  loadSubmissions(): void {
    this.loading = true;
    this.error = null;
    
    this.scoreService.getSubmissions()
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => this.loading = false)
      )
      .subscribe({
        next: (submissions) => {
          if (!submissions || submissions.length === 0) {
            this.error = 'No submissions found. You may not have access or no submissions exist.';
            this.submissions = [];
            return;
          }
          
          this.submissions = submissions;
          
          // Auto-select first submission if available
          if (submissions.length > 0 && !this.selectedSubmissionId) {
            this.onSubmissionSelect(submissions[0].submissionId);
          }
        },
        error: (err) => {
          this.error = err.message || 'Failed to load submissions. Please check your Synapse authentication.';
          this.submissions = [];
          console.error('Error loading submissions:', err);
        }
      });
  }

  /**
   * Handle submission selection from dropdown
   */
  onSubmissionSelect(submissionId: string): void {
    if (!submissionId) {
      this.error = 'Invalid submission selected';
      return;
    }
    
    this.selectedSubmissionId = submissionId;
    this.scoreService.setSelectedSubmission(submissionId);
    
    // Reset expansion state when changing submissions
    this.expandedSections.clear();
    this.expandedVariables.clear();
    
    this.loadScores(submissionId);
  }

  /**
   * Load summarized scores for selected submission
   * Implements logic from R functions:
   * - pull_reviews_table()
   * - calculate_submission_score()
   */
  loadScores(submissionId: string): void {
    this.loading = true;
    this.error = null;
    
    this.scoreService.getSummarizedScores(submissionId)
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => this.loading = false)
      )
      .subscribe({
        next: (scores) => {
          if (!scores) {
            this.error = 'No scores found for this submission';
            this.summarizedScore = null;
            return;
          }
          
          // Validate score data
          if (scores.reviewCount === 0) {
            this.error = 'This submission has not been reviewed yet';
          }
          
          this.summarizedScore = scores;
        },
        error: (err) => {
          this.error = err.message || 'Failed to load scores. The submission may not have any reviews yet.';
          this.summarizedScore = null;
          console.error('Error loading scores:', err);
        }
      });
  }

  /**
   * Toggle section expansion
   */
  toggleSection(sectionName: string): void {
    if (this.expandedSections.has(sectionName)) {
      this.expandedSections.delete(sectionName);
    } else {
      this.expandedSections.add(sectionName);
    }
  }

  /**
   * Check if section is expanded
   */
  isSectionExpanded(sectionName: string): boolean {
    return this.expandedSections.has(sectionName);
  }

  /**
   * Toggle variable expansion
   */
  toggleVariable(variableName: string): void {
    if (this.expandedVariables.has(variableName)) {
      this.expandedVariables.delete(variableName);
    } else {
      this.expandedVariables.add(variableName);
    }
  }

  /**
   * Check if variable is expanded
   */
  isVariableExpanded(variableName: string): boolean {
    return this.expandedVariables.has(variableName);
  }

  /**
   * Format score to 2 decimal places
   */
  formatScore(score: number): string {
    return score.toFixed(2);
  }

  /**
   * Get score color based on value (traffic light system)
   * Score interpretation (1-5 scale):
   * - 4.0-5.0: High (Green) - Strong candidate
   * - 3.0-3.9: Medium-High (Orange) - Promising candidate
   * - 2.0-2.9: Medium-Low (Light Red) - Needs improvement
   * - 1.0-1.9: Low (Red) - Not recommended
   * - 0.0: No score/Not applicable
   */
  getScoreColor(score: number): string {
    if (!score || score === 0) return 'no-score';
    if (score >= 4.0) return 'high-score';
    if (score >= 3.0) return 'medium-score';
    if (score >= 2.0) return 'low-score';
    return 'very-low-score';
  }

  /**
   * Check if scores are available for display
   */
  hasScores(): boolean {
    return this.summarizedScore !== null && 
           this.summarizedScore.reviewCount > 0 &&
           this.summarizedScore.sectionScores.length > 0;
  }

  /**
   * Download scores as CSV
   * Provides export functionality similar to R data.frame export
   */
  downloadCSV(): void {
    if (!this.selectedSubmissionId) {
      this.error = 'No submission selected';
      return;
    }

    if (!this.hasScores()) {
      this.error = 'No scores available to download';
      return;
    }
    
    this.loading = true;
    this.scoreService.downloadScoresCSV(this.selectedSubmissionId)
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => this.loading = false)
      )
      .subscribe({
        next: (blob) => {
          if (!blob || blob.size === 0) {
            this.error = 'Downloaded file is empty';
            return;
          }
          
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement('a');
          const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
          const submissionName = this.summarizedScore?.submissionName || this.selectedSubmissionId;
          
          link.href = url;
          link.download = `stopad_scores_${submissionName}_${timestamp}.csv`;
          link.click();
          
          // Clean up
          setTimeout(() => window.URL.revokeObjectURL(url), 100);
        },
        error: (err) => {
          console.error('Error downloading CSV:', err);
          this.error = err.message || 'Failed to download CSV. Please try again.';
        }
      });
  }

  /**
   * Expand all sections
   */
  expandAll(): void {
    if (this.summarizedScore) {
      this.summarizedScore.sectionScores.forEach(section => {
        this.expandedSections.add(section.sectionName);
        section.variableScores.forEach(variable => {
          this.expandedVariables.add(variable.variableName);
        });
      });
    }
  }

  /**
   * Collapse all sections
   */
  collapseAll(): void {
    this.expandedSections.clear();
    this.expandedVariables.clear();
  }
}