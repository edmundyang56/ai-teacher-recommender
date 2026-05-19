import { Teacher } from '../models';

export interface ReasonResult {
  teacher: Teacher;
  reasons: string[];
  matchScore: number;
}

export class ReasonGenerator {
  static generateMatchReasons(teacher: Teacher): string[] {
    const reasons: string[] = [];

    if (teacher.tutoringSubjects) {
      reasons.push(`可辅导科目: ${teacher.tutoringSubjects}`);
    }

    if (teacher.tutoringInternational) {
      reasons.push(`国际课程: ${teacher.tutoringInternational}`);
    }

    if (teacher.tutoringLanguages) {
      reasons.push(`编程/工具: ${teacher.tutoringLanguages}`);
    }

    if (teacher.educationInfo.length > 0) {
      const highest = teacher.educationInfo[teacher.educationInfo.length - 1];
      reasons.push(`${highest.level}: ${highest.school}`);
    }

    if (teacher.tutoringAreas) {
      reasons.push(`辅导领域: ${teacher.tutoringAreas}`);
    }

    return reasons;
  }

  static generateComparisonReason(teacher1: Teacher, teacher2: Teacher, field: string): string {
    switch (field) {
      case 'education':
        const edu1 = teacher1.educationInfo.length > 0 ? teacher1.educationInfo[teacher1.educationInfo.length - 1].level : '';
        const edu2 = teacher2.educationInfo.length > 0 ? teacher2.educationInfo[teacher2.educationInfo.length - 1].level : '';
        return `${teacher1.name}学历更高(${edu1} vs ${edu2})`;
      
      case 'experience':
        return `${teacher1.name}经验更丰富`;
      
      case 'international':
        return `${teacher1.name}有更多国际课程经验`;
      
      default:
        return `${teacher1.name}综合条件更优`;
    }
  }

  static generateSummaryReason(teachers: Teacher[]): string {
    if (teachers.length === 0) return '暂无推荐';

    const subjects = new Set<string>();
    const internationals = new Set<string>();
    
    teachers.forEach(t => {
      if (t.tutoringSubjects) {
        t.tutoringSubjects.split(',').forEach(s => subjects.add(s.trim()));
      }
      if (t.tutoringInternational) {
        t.tutoringInternational.split(',').forEach(s => internationals.add(s.trim()));
      }
    });

    const parts: string[] = [];
    
    if (subjects.size > 0) {
      parts.push(`涵盖${subjects.size}个科目`);
    }
    
    if (internationals.size > 0) {
      parts.push(`${internationals.size}种国际课程`);
    }
    
    return parts.length > 0 ? parts.join('，') : '综合推荐';
  }
}
