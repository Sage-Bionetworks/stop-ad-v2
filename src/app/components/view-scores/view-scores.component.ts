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
  searchTerm: string = '';
  filteredSections: SectionScore[] = [];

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
            this.filteredSections = [];
            return;
          }
          
          // Validate score data
          if (scores.reviewCount === 0) {
            this.error = 'This submission has not been reviewed yet';
          }
          
          this.summarizedScore = scores;
          this.filteredSections = scores.sectionScores || [];
          this.applySearch();
        },
        error: (err) => {
          this.error = err.message || 'Failed to load scores. The submission may not have any reviews yet.';
          this.summarizedScore = null;
          this.filteredSections = [];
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
   * Format score to 2 decimal places or show full precision
   */
  formatScore(score: number): string {
    if (score === 0) return '0';
    if (score < 0) return score.toString();
    // Show more precision for very small numbers
    if (score < 0.01) return score.toFixed(6);
    return score.toFixed(2);
  }

  /**
   * Apply search filter to sections
   */
  applySearch(): void {
    if (!this.summarizedScore) {
      this.filteredSections = [];
      return;
    }

    if (!this.searchTerm || this.searchTerm.trim() === '') {
      this.filteredSections = this.summarizedScore.sectionScores;
      return;
    }

    const term = this.searchTerm.toLowerCase();
    this.filteredSections = this.summarizedScore.sectionScores.filter(section => {
      // Search in section name
      if (section.sectionDisplayName.toLowerCase().includes(term)) {
        return true;
      }
      
      // Search in scorer names
      if (section.allScorers.some(scorer => scorer.toLowerCase().includes(term))) {
        return true;
      }
      
      // Search in variable details
      if (section.variableScores.some(v => 
        v.variableDisplayName.toLowerCase().includes(term) ||
        v.reviewerScores?.some(rs => 
          rs.reviewerName.toLowerCase().includes(term) ||
          rs.comments?.toLowerCase().includes(term)
        )
      )) {
        return true;
      }
      
      return false;
    });
  }

  /**
   * Handle search input change
   */
  onSearchChange(): void {
    this.applySearch();
  }

  /**
   * Refresh data for current submission
   */
  refreshData(): void {
    if (this.selectedSubmissionId) {
      this.loadScores(this.selectedSubmissionId);
    } else {
      this.loadSubmissions();
    }
  }

  /**
   * Submit review with updated overall score and comments
   */
  submitReview(): void {
    if (!this.selectedSubmissionId || !this.summarizedScore) {
      this.error = 'No submission selected';
      return;
    }

    // TODO: Implement actual submission to backend/Synapse
    const reviewData = {
      submissionId: this.selectedSubmissionId,
      reviewedOverallScore: this.summarizedScore.reviewedOverallScore,
      internalComments: this.summarizedScore.internalComments,
      externalComments: this.summarizedScore.externalComments
    };

    console.log('Submitting review:', reviewData);
    
    // Show success message (temporary - replace with actual API call)
    alert('Review submitted successfully!\n\nNote: This is a mock submission. Integration with Synapse backend is pending.');
  }

  /**
   * Expand all sections
   */
  expandAll(): void {
    if (this.filteredSections) {
      this.filteredSections.forEach(section => {
        this.expandedSections.add(section.sectionName);
      });
    }
  }

  /**
   * Collapse all sections
   */
  collapseAll(): void {
    this.expandedSections.clear();
  }
}