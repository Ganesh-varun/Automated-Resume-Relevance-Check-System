export interface JobDescription {
  id: string;
  content: string;
  title?: string;
  company?: string;
  requirements: string[];
  skills: string[];
  certifications?: string[];
  experience_level?: string;
  location?: string;
  uploadedAt: Date;
  confirmed: boolean;
}

export interface Resume {
  id: string;
  fileName: string;
  content: string;
  parseStatus: 'parsing' | 'success' | 'failed';
  parseError?: string;
  parsedData: {
    name: string;
    email: string;
    phone?: string;
    skills: string[];
    experience: string[];
    education: string[];
    certifications: string[];
    projects: Array<{
      name: string;
      description: string;
      technologies: string[];
    }>;
    workExperience: Array<{
      company: string;
      position: string;
      duration: string;
      description: string;
    }>;
    languages?: string[];
  };
  uploadedAt: Date;
}

export interface RelevanceResult {
  candidateId: string;
  candidateName: string;
  relevanceScore: number; // 0-100
  fitVerdict: 'High' | 'Medium' | 'Low';
  matchedSkills: string[];
  missingSkills: string[];
  missingCertifications: string[];
  missingProjects: string[];
  strengthAreas: string[];
  improvementAreas: string[];
  personalizedFeedback: string;
  overallFeedback: string;
  resume: Resume;
}

export interface ApiResponse {
  results: RelevanceResult[];
  summary: {
    totalCandidates: number;
    averageScore: number;
    highFitCount: number;
    mediumFitCount: number;
    lowFitCount: number;
    topSkillsFound: string[];
    topCandidates: RelevanceResult[];
    processingTime: number;
  };
}

export type ProcessingStep = 'upload-jd' | 'confirm-jd' | 'upload-resumes' | 'processing' | 'results';