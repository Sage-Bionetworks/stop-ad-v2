import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ScoreService } from '../../services/score.service';
import { 
  Submission, 
  SummarizedScore, 
  SectionScore,
  VariableScore 
} from '../../models/score.model';

@Component({
  selector: 'app-view-scores',
  templateUrl: './view-scores.component.html',
  styleUrls: ['./view-scores.component.scss']
})
export class ViewScoresComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  
  submissions: Submission[] = [];
  selectedSubmissionId: string | null = null;
  summarizedScore: SummarizedScore | null = null;
  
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
   * Load all submissions
   */
  loadSubmissions(): void {
    this.loading = true;
    this.error = null;
    
    this.scoreService.getSubmissions()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (submissions) => {
          this.submissions = submissions;
          this.loading = false;
          
          // Auto-select first submission if available
          if (submissions.length > 0 && !this.selectedSubmissionId) {
            this.onSubmissionSelect(submissions[0].submissionId);
          }
        },
        error: (err) => {
          this.error = 'Failed to load submissions';
          this.loading = false;
          console.error('Error loading submissions:', err);
        }
      });
  }

  /**
   * Handle submission selection
   */
  onSubmissionSelect(submissionId: string): void {
    this.selectedSubmissionId = submissionId;
    this.scoreService.setSelectedSubmission(submissionId);
    this.loadScores(submissionId);
  }

  /**
   * Load summarized scores for selected submission
   */
  loadScores(submissionId: string): void {
    this.loading = true;
    this.error = null;
    
    this.scoreService.getSummarizedScores(submissionId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (scores) => {
          this.summarizedScore = scores;
          this.loading = false;
        },
        error: (err) => {
          this.error = 'Failed to load scores';
          this.loading = false;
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
   */
  getScoreColor(score: number): string {
    if (score >= 4.0) return 'high-score';
    if (score >= 3.0) return 'medium-score';
    if (score >= 2.0) return 'low-score';
    return 'very-low-score';
  }

  /**
   * Download scores as CSV
   */
  downloadCSV(): void {
    if (!this.selectedSubmissionId) return;
    
    this.scoreService.downloadScoresCSV(this.selectedSubmissionId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (blob) => {
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `scores_${this.selectedSubmissionId}_${new Date().getTime()}.csv`;
          link.click();
          window.URL.revokeObjectURL(url);
        },
        error: (err) => {
          console.error('Error downloading CSV:', err);
          this.error = 'Failed to download CSV';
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