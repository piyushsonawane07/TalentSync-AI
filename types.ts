
export interface Skill {
  name: string;
  level: 'Beginner' | 'Intermediate' | 'Expert';
  yearsOfExperience?: number;
}

export interface WorkExperience {
  role: string;
  company: string;
  duration: string;
  keyAchievements: string[];
}

export interface Education {
  degree: string;
  institution: string;
  year: string;
}

export interface MarketInsight {
  skillName: string;
  trend: 'Rising' | 'Stable' | 'Declining';
  relevanceScore: number; // 0-100
  notes: string;
  sources?: string[];
}

export type CandidateStatus = 'new' | 'shortlisted' | 'rejected';

export interface CandidateProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  summary: string;
  skills: Skill[];
  experience: WorkExperience[];
  education: Education[];
  // Agent generated fields
  marketAnalysis?: MarketInsight[];
  interviewQuestions?: string[];
  overallMatchScore?: number; // 0-100 based on job description
  strengths?: string[];
  weaknesses?: string[];
  groundingMetadata?: string[];
  createdAt?: number;
  status?: CandidateStatus;
}

export enum AgentStatus {
  IDLE = 'IDLE',
  PARSING = 'PARSING',
  RESEARCHING = 'RESEARCHING',
  GENERATING_QUESTIONS = 'GENERATING_QUESTIONS',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}

export type ViewState = 'dashboard' | 'upload' | 'candidate-detail' | 'comparison' | 'pipeline' | 'settings';

export interface ComparisonTablePoint {
  candidateName: string;
  assessment: string;
}

export interface ComparisonRow {
  feature: string;
  assessments: ComparisonTablePoint[];
}

export interface ComparisonAnalysis {
  executiveSummary: string;
  comparisonTable: ComparisonRow[];
  winner: string;
  detailedAnalysis: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
}
