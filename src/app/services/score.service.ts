import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, BehaviorSubject, throwError } from 'rxjs';
import { map, catchError, retry } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { 
  SummarizedScore, 
  Score, 
  Submission,
  LookupTableEntry,
  ClinicalMultiplierConfig 
} from '../models/model';

/**
 * Service for managing submission scores
 * 
 * This service interfaces with the backend API to:
 * - Fetch submissions from Synapse
 * - Calculate geometric means for scores (matching R implementation)
 * - Apply clinical multipliers
 * - Generate summarized score reports
 * 
 * Authentication Note:
 * This service assumes the backend handles Synapse OAuth authentication.
 * The R Shiny app uses mod_synapse_oauth for authentication.
 * For Angular, you should implement:
 * 1. An HttpInterceptor to attach Synapse auth tokens to requests
 * 2. OAuth flow integration (similar to the R config.yml OAuth setup)
 * 3. Session management for Synapse credentials
 * 
 * Backend API should validate:
 * - User is member of STOP-AD_Reviewers team (Synapse team ID: 3403721)
 * - User is a Certified User on Synapse (for saving reviews)
 */
@Injectable({
  providedIn: 'root'
})
export class ScoreService {
  private apiUrl = environment.apiUrl;
  private selectedSubmissionSubject = new BehaviorSubject<string | null>(null);
  selectedSubmission$ = this.selectedSubmissionSubject.asObservable();

  constructor(private http: HttpClient) {}

  /**
   * Get HTTP headers with auth token
   * TODO: Implement proper Synapse OAuth token injection
   */
  private getHeaders(): HttpHeaders {
    // In production, this should get the Synapse auth token from an auth service
    // The R app uses synapse$Synapse() client with OAuth
    return new HttpHeaders({
      'Content-Type': 'application/json',
      // 'Authorization': `Bearer ${this.authService.getSynapseToken()}`
    });
  }

  /**
   * Handle HTTP errors
   */
  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'An unknown error occurred';
    
    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Server-side error
      switch (error.status) {
        case 401:
          errorMessage = 'Unauthorized. Please log in to Synapse.';
          break;
        case 403:
          errorMessage = 'Access denied. You must be a member of STOP-AD_Reviewers team.';
          break;
        case 404:
          errorMessage = 'Resource not found.';
          break;
        case 500:
          errorMessage = 'Server error. Please try again later.';
          break;
        default:
          errorMessage = `Error ${error.status}: ${error.message}`;
      }
    }
    
    console.error('ScoreService Error:', error);
    return throwError(() => new Error(errorMessage));
  }

  /**
   * Get all submissions available for scoring
   * Fetches from Synapse via backend API
   * 
   * In R implementation, this uses:
   * - get_submissions() function
   * - Queries Synapse tables for form submissions
   */
  getSubmissions(): Observable<Submission[]> {
    return this.http.get<Submission[]>(
      `${this.apiUrl}/submissions`,
      { headers: this.getHeaders() }
    ).pipe(
      retry(1),
      catchError(this.handleError)
    );
  }

  /**
   * Get summarized scores for a specific submission
   * 
   * Backend should implement logic from R functions:
   * - pull_reviews_table(): Get all reviews from Synapse
   * - calculate_submission_score(): Calculate overall score with clinical multiplier
   * - Uses geometric mean for aggregation
   */
  getSummarizedScores(submissionId: string): Observable<SummarizedScore> {
    return this.http.get<SummarizedScore>(
      `${this.apiUrl}/scores/summarized/${submissionId}`,
      { headers: this.getHeaders() }
    ).pipe(
      retry(1),
      catchError(this.handleError)
    );
  }

  /**
   * Get detailed scores for a submission
   * Returns raw score entries from all reviewers
   */
  getDetailedScores(submissionId: string): Observable<Score[]> {
    return this.http.get<Score[]>(
      `${this.apiUrl}/scores/detailed/${submissionId}`,
      { headers: this.getHeaders() }
    ).pipe(
      retry(1),
      catchError(this.handleError)
    );
  }

  /**
   * Submit or update a score/review
   * Requires Certified User status on Synapse
   * 
   * @param score - Score object to save
   * @returns Observable of saved score
   */
  submitScore(score: Score): Observable<Score> {
    return this.http.post<Score>(
      `${this.apiUrl}/scores`,
      score,
      { headers: this.getHeaders() }
    ).pipe(
      catchError(this.handleError)
    );
  }

  /**
   * Calculate geometric mean (matching R implementation)
   * 
   * This matches the R implementation in the stopadforms package:
   * geometric_mean <- function(x) {
   *   exp(mean(log(x[x > 0])))
   * }
   * 
   * Note: In R, they use exp(mean(log(x))) which is mathematically equivalent
   * to (x1 * x2 * ... * xn)^(1/n)
   */
  calculateGeometricMean(values: number[]): number {
    const nonZeroValues = values.filter(v => v > 0);
    if (nonZeroValues.length === 0) return 0;
    
    // Using log approach for numerical stability with large datasets
    const logSum = nonZeroValues.reduce((acc, val) => acc + Math.log(val), 0);
    return Math.exp(logSum / nonZeroValues.length);
  }

  /**
   * Apply clinical multiplier to score
   * 
   * Corresponds to R function: append_clinical_to_submission()
   * The multiplier adjusts scores based on clinical relevance criteria
   * 
   * @param baseScore - Base calculated score
   * @param multiplier - Clinical multiplier (typically 0.5 to 2.0)
   * @returns Adjusted score
   */
  applyClincalMultiplier(baseScore: number, multiplier: number): number {
    return baseScore * multiplier;
  }

  /**
   * Get lookup table for form field mappings
   * The R implementation uses a lookup_table data object
   * This maps form fields to display names and sections
   */
  getLookupTable(): Observable<LookupTableEntry[]> {
    return this.http.get<LookupTableEntry[]>(
      `${this.apiUrl}/lookup-table`,
      { headers: this.getHeaders() }
    ).pipe(
      retry(1),
      catchError(this.handleError)
    );
  }

  /**
   * Set selected submission
   */
  setSelectedSubmission(submissionId: string): void {
    this.selectedSubmissionSubject.next(submissionId);
  }

  /**
   * Download scores as CSV
   * Corresponds to R data export functionality
   */
  downloadScoresCSV(submissionId: string): Observable<Blob> {
    return this.http.get(
      `${this.apiUrl}/scores/download/${submissionId}`,
      { 
        headers: this.getHeaders(),
        responseType: 'blob' 
      }
    ).pipe(
      catchError(this.handleError)
    );
  }

  /**
   * Check if user is authenticated with Synapse
   * Should verify Synapse OAuth token is valid
   */
  isAuthenticated(): Observable<boolean> {
    return this.http.get<{ authenticated: boolean }>(
      `${this.apiUrl}/auth/status`,
      { headers: this.getHeaders() }
    ).pipe(
      map(response => response.authenticated),
      catchError(() => throwError(() => new Error('Authentication check failed')))
    );
  }

  /**
   * Check if user has required permissions
   * - Member of STOP-AD_Reviewers team
   * - Certified User status (for saving reviews)
   */
  checkPermissions(): Observable<{ canView: boolean; canEdit: boolean }> {
    return this.http.get<{ canView: boolean; canEdit: boolean }>(
      `${this.apiUrl}/auth/permissions`,
      { headers: this.getHeaders() }
    ).pipe(
      catchError(this.handleError)
    );
  }
}