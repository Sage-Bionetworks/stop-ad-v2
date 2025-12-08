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
  }