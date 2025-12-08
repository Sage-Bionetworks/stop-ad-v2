import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { SummarizedScore, Score, Submission } from '../models/score.model';

@Injectable({
  providedIn: 'root'
})
export class ScoreService {
  private apiUrl = environment.apiUrl; // Your backend API URL
  private selectedSubmissionSubject = new BehaviorSubject<string | null>(null);
  selectedSubmission$ = this.selectedSubmissionSubject.asObservable();

  constructor(private http: HttpClient) {}

  /**
   * Get all submissions available for scoring
   */
  getSubmissions(): Observable<Submission[]> {
    return this.http.get<Submission[]>(`${this.apiUrl}/submissions`);
  }

  /**
   * Get summarized scores for a specific submission
   */
  getSummarizedScores(submissionId: string): Observable<SummarizedScore> {
    return this.http.get<SummarizedScore>(
      `${this.apiUrl}/scores/summarized/${submissionId}`
    );
  }

  /**
   * Get detailed scores for a submission
   */
  getDetailedScores(submissionId: string): Observable<Score[]> {
    return this.http.get<Score[]>(
      `${this.apiUrl}/scores/detailed/${submissionId}`
    );
  }

  /**
   * Calculate geometric mean (matching R implementation)
   */
  calculateGeometricMean(values: number[]): number {
    const nonZeroValues = values.filter(v => v > 0);
    if (nonZeroValues.length === 0) return 0;
    
    const product = nonZeroValues.reduce((acc, val) => acc * val, 1);
    return Math.pow(product, 1 / nonZeroValues.length);
  }

  /**
   * Set selected submission
   */
  setSelectedSubmission(submissionId: string): void {
    this.selectedSubmissionSubject.next(submissionId);
  }

  /**
   * Download scores as CSV
   */
  downloadScoresCSV(submissionId: string): Observable<Blob> {
    return this.http.get(
      `${this.apiUrl}/scores/download/${submissionId}`,
      { responseType: 'blob' }
    );
  }
}