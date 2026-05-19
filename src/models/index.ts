export type EducationLevel = '本科' | '硕士' | '博士' | '博士后';
export type InteractivityLevel = '高' | '中' | '低';
export type StrictnessLevel = '严格' | '适中' | '宽松';
export type FunLevel = '生动' | '平实';
export type TeacherStatus = '定薪中' | '已定薪' | '已上课' | '不合作';

export interface EducationInfo {
  level: EducationLevel;
  school: string;
  major: string;
}

export interface Teacher {
  id: number;
  name: string;
  watchNotes: string;
  tutoringAreas: string;
  selfIntro: string;
  status: TeacherStatus;
  educationInfo: EducationInfo[];
  tutoringSubjects: string;
  tutoringLanguages: string;
  tutoringInternational: string;
  createdAt: string;
  updatedAt: string;
}

export interface TeacherCreateInput {
  name: string;
  watchNotes?: string;
  tutoringAreas?: string;
  selfIntro?: string;
  status?: TeacherStatus;
  bachelorSchool?: string;
  bachelorMajor?: string;
  masterSchool?: string;
  masterMajor?: string;
  doctoralSchool?: string;
  doctoralMajor?: string;
  postdocSchool?: string;
  postdocResearch?: string;
  tutoringSubjects?: string;
  tutoringLanguages?: string;
  tutoringInternational?: string;
}

export interface TeacherUpdateInput extends Partial<TeacherCreateInput> {
  id: number;
}

export interface StudentRequirement {
  id: number;
  subject?: string;
  grade?: string;
  educationRequired?: EducationLevel;
  teachingYearsMin?: number;
  interactivity?: InteractivityLevel;
  strictness?: StrictnessLevel;
  funLevel?: FunLevel;
  ratingMin?: number;
  priceMin?: number;
  priceMax?: number;
  availableTime?: string;
  keywords?: string;
  rawInput?: string;
  createdAt: string;
}

export interface RecommendationRecord {
  id: number;
  requirementId: number;
  teacherId: number;
  matchScore: number;
  matchReason: string;
  rank: number;
  createdAt: string;
}

export interface RecommendationResult {
  teacher: Teacher;
  matchScore: number;
  matchReason: string;
  rank: number;
}
