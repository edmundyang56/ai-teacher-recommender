import { Teacher, StudentRequirement } from '../models';

export interface MatchScore {
  totalScore: number;
  breakdown: {
    basicInfoScore: number;
    tutoringScore: number;
    internationalScore: number;
    languageScore: number;
  };
}

export class MatchingAlgorithm {
  static calculateMatchScore(teacher: Teacher, requirement: StudentRequirement): MatchScore {
    let basicInfoScore = 0;
    let tutoringScore = 0;
    let internationalScore = 0;
    let languageScore = 0;

    if (requirement.subject && teacher.tutoringSubjects.toLowerCase().includes(requirement.subject.toLowerCase())) {
      tutoringScore += 0.25;
    }

    const highestEdu = teacher.educationInfo.length > 0 
      ? teacher.educationInfo[teacher.educationInfo.length - 1].level 
      : null;
    
    if (requirement.educationRequired && highestEdu === requirement.educationRequired) {
      basicInfoScore += 0.15;
    }

    if (requirement.keywords) {
      const keywords = requirement.keywords.toLowerCase().split(/[,，;；]/);
      keywords.forEach(keyword => {
        keyword = keyword.trim();
        if (keyword && teacher.tutoringSubjects.toLowerCase().includes(keyword)) {
          tutoringScore += 0.1;
        }
        if (keyword && teacher.tutoringInternational.toLowerCase().includes(keyword)) {
          internationalScore += 0.1;
        }
        if (keyword && teacher.tutoringLanguages.toLowerCase().includes(keyword)) {
          languageScore += 0.1;
        }
      });
    }

    basicInfoScore = Math.min(basicInfoScore, 0.3);
    tutoringScore = Math.min(tutoringScore, 0.35);
    internationalScore = Math.min(internationalScore, 0.2);
    languageScore = Math.min(languageScore, 0.15);

    const totalScore = Math.min(basicInfoScore + tutoringScore + internationalScore + languageScore, 1);

    return {
      totalScore,
      breakdown: {
        basicInfoScore,
        tutoringScore,
        internationalScore,
        languageScore,
      },
    };
  }

  static rankTeachers(teachers: Teacher[], requirement: StudentRequirement): Teacher[] {
    const scoredTeachers = teachers.map(teacher => ({
      teacher,
      score: this.calculateMatchScore(teacher, requirement).totalScore,
    }));

    return scoredTeachers
      .sort((a, b) => b.score - a.score)
      .map(item => item.teacher);
  }

  static getMatchPercentage(score: number): number {
    return Math.round(score * 100);
  }
}
