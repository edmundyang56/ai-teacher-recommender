import { Teacher, StudentRequirement } from '../models';
import { TeacherDAO } from '../dao';
import { MatchingAlgorithm } from './matching-algorithm';

export interface RecommendationResult {
  teacher: Teacher;
  matchScore: number;
  matchReason: string;
  rank: number;
}

export interface RecommendationOptions {
  topN?: number;
  minScore?: number;
  useLLM?: boolean;
}

export class RecommendationService {
  static recommend(
    requirement: StudentRequirement,
    options: RecommendationOptions = {}
  ): RecommendationResult[] {
    const { topN = 10, minScore = 0 } = options;

    let teachers = TeacherDAO.findAll();

    if (teachers.length === 0) {
      return [];
    }

    const matchResults = teachers.map(teacher => ({
      teacher,
      score: MatchingAlgorithm.calculateMatchScore(teacher, requirement).totalScore,
    }));

    const filteredResults = matchResults.filter(r => r.score >= minScore);

    const sortedResults = filteredResults.sort((a, b) => b.score - a.score);

    const topResults = sortedResults.slice(0, topN);

    return topResults.map((result, index) => ({
      teacher: result.teacher,
      matchScore: result.score,
      matchReason: this.generateReason(result.teacher, result.score),
      rank: index + 1,
    }));
  }

  static recommendWithFilter(
    requirement: StudentRequirement,
    filterCriteria: Partial<Teacher>,
    options: RecommendationOptions = {}
  ): RecommendationResult[] {
    const { topN = 10, minScore = 0 } = options;

    let teachers: Teacher[];

    if (Object.keys(filterCriteria).length > 0) {
      teachers = TeacherDAO.findWithFilter(filterCriteria);
    } else {
      teachers = TeacherDAO.findAll();
    }

    if (teachers.length === 0) {
      return [];
    }

    const matchResults = teachers.map(teacher => ({
      teacher,
      score: MatchingAlgorithm.calculateMatchScore(teacher, requirement).totalScore,
    }));

    const filteredResults = matchResults.filter(r => r.score >= minScore);

    const sortedResults = filteredResults.sort((a, b) => b.score - a.score);

    const topResults = sortedResults.slice(0, topN);

    return topResults.map((result, index) => ({
      teacher: result.teacher,
      matchScore: result.score,
      matchReason: this.generateReason(result.teacher, result.score),
      rank: index + 1,
    }));
  }

  private static generateReason(teacher: Teacher, score: number): string {
    const reasons: string[] = [];

    if (teacher.tutoringSubjects) {
      reasons.push(`可辅导: ${teacher.tutoringSubjects}`);
    }

    if (teacher.tutoringInternational) {
      reasons.push(`国际课程: ${teacher.tutoringInternational}`);
    }

    if (teacher.educationInfo.length > 0) {
      const highest = teacher.educationInfo[teacher.educationInfo.length - 1];
      reasons.push(`${highest.level}: ${highest.school}`);
    }

    if (reasons.length === 0) {
      reasons.push('综合匹配度较高');
    }

    return reasons.slice(0, 3).join('；');
  }

  static getMatchScoreDetails(
    teacherId: number,
    requirement: StudentRequirement
  ): { teacher: Teacher; score: number } | null {
    const teacher = TeacherDAO.findById(teacherId);

    if (!teacher) {
      return null;
    }

    const score = MatchingAlgorithm.calculateMatchScore(teacher, requirement).totalScore;

    return { teacher, score };
  }
}
