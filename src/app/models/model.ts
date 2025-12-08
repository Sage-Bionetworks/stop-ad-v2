/**
 * Model definitions for STOP-AD Forms Angular
 * Migrated from R Shiny implementation
 */

/**
 * Represents a compound submission to the STOP-AD portal
 */
export interface Submission {
  submissionId: string;
  submissionName: string;
  submitterId: string;
  submitterName: string;
  submissionDate: Date;
  status: string;
  // Optional fields from form data
  compoundName?: string;
  targetName?: string;
  clinicalMultiplier?: number;
}

/**
 * Individual score entry from a reviewer
 * Corresponds to the weighted_scores structure in R implementation
 */
export interface Score {
  submissionId: string;
  submissionName: string;
  sectionName: string;
  variableName: string;
  score: number;
  reviewerId: string;
  reviewerName: string;
  reviewDate: Date;
  comments?: string;
  weight?: number; // Weight for this score component
}

/**
 * Aggregated scores for a submission
 * Calculated using geometric mean as per R implementation
 */
export interface SummarizedScore {
  submissionId: string;
  submissionName: string;
  overallScore: number;
  sectionScores: SectionScore[];
  reviewCount: number;
  lastReviewed: Date;
  clinicalMultiplier?: number; // Applied to final score calculation
  // Fields for review/edit
  reviewedOverallScore?: number;
  internalComments?: string;
  externalComments?: string;
}

/**
 * Scores aggregated by section (for table display matching RShiny)
 */
export interface SectionScore {
  sectionName: string;
  sectionDisplayName: string;
  geometricMean: number;
  variableScores: VariableScore[];
  reviewerScores: ReviewerSectionScore[];
  weight?: number; // Section weight in overall calculation
  // For table display
  gammaValues: number[]; // Array of gamma/weight values for variables in this section
  allScorers: string[]; // List of all scorer names for this section
  hasComments: boolean;
  itemCount: number; // Number of variable-scorer combinations
}

/**
 * Scores for individual variables within a section
 */
export interface VariableScore {
  variableName: string;
  variableDisplayName: string;
  geometricMean: number;
  scores: number[];
  reviewerScores: ReviewerScore[];
  weight?: number; // Variable weight in section calculation
  gamma?: number; // Gamma/weight value for this variable
}

/**
 * Individual reviewer's score for a variable (used for detail rows)
 */
export interface ReviewerScore {
  reviewerId: string;
  reviewerName: string;
  score: number;
  comments?: string;
  species?: string;
  gamma?: number; // Weight for this specific variable
}

/**
 * Aggregated section score by reviewer
 */
export interface ReviewerSectionScore {
  reviewerId: string;
  reviewerName: string;
  geometricMean: number;
}

/**
 * Individual section/step score entry from secTable
 * Represents one scorer's score for one step/variable
 */
export interface SectionScoreEntry {
  formDataId: string;
  submission: string;
  step: string; // Variable/step name
  scorer: string; // Reviewer ID
  scorerName?: string; // Reviewer display name
  score: number;
  comments?: string;
  species?: string;
  gamma?: number; // Weight from lookup table
}

/**
 * Lookup table entry for form field mappings
 * Corresponds to lookup_table in R implementation
 */
export interface LookupTableEntry {
  fieldName: string;
  displayName: string;
  section: string;
  weight?: number;
  dataType?: string;
}

/**
 * Clinical multiplier configuration
 * Used in final score calculation as per R calculate_submission_score
 */
export interface ClinicalMultiplierConfig {
  field: string;
  value: any;
  multiplier: number;
}