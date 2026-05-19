import { StudentRequirement } from '../models';
import { EducationLevel } from '../models';

export interface RequirementInput {
  subject?: string;
  grade?: string;
  education?: EducationLevel;
  teachingYearsMin?: number;
  interactivity?: string;
  strictness?: string;
  funLevel?: string;
  ratingMin?: number;
  priceMin?: number;
  priceMax?: number;
  availableTime?: string;
  keywords?: string;
}

export interface ParsedResult {
  input: RequirementInput;
  confidence: number;
  source: 'ai' | 'structured' | 'hybrid';
  rawIntent?: string;
}

export class RequirementParser {
  static parse(input: RequirementInput): StudentRequirement {
    const now = new Date().toISOString();
    
    return {
      id: 0,
      subject: input.subject,
      grade: input.grade,
      educationRequired: input.education,
      teachingYearsMin: input.teachingYearsMin,
      interactivity: input.interactivity as any,
      strictness: input.strictness as any,
      funLevel: input.funLevel as any,
      ratingMin: input.ratingMin,
      priceMin: input.priceMin,
      priceMax: input.priceMax,
      availableTime: input.availableTime,
      keywords: input.keywords,
      createdAt: now,
    };
  }

  static parseFallback(input: RequirementInput): StudentRequirement {
    return this.parse(input);
  }

  static structuredParse(text: string): RequirementInput {
    const input: RequirementInput = {};
    const lowerText = text.toLowerCase();

    const subjects = ['数学', '语文', '英语', '物理', '化学', '生物', '历史', '地理', '政治', 'Alevel', 'IB', 'AP'];
    for (const subject of subjects) {
      if (lowerText.includes(subject.toLowerCase())) {
        input.subject = subject;
        input.keywords = (input.keywords || '') + subject;
        break;
      }
    }

    if (lowerText.includes('博士')) {
      input.education = '博士';
    } else if (lowerText.includes('硕士')) {
      input.education = '硕士';
    } else if (lowerText.includes('本科')) {
      input.education = '本科';
    }

    if (lowerText.includes('国际课程') || lowerText.includes('alevel') || lowerText.includes('ib')) {
      input.keywords = (input.keywords || '') + ',Alevel,IB';
    }

    if (lowerText.includes('编程') || lowerText.includes('python')) {
      input.keywords = (input.keywords || '') + ',Python';
    }

    return input;
  }

  static validate(input: RequirementInput): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (input.education && !['博士', '硕士', '本科', '博士后'].includes(input.education)) {
      errors.push('学历必须是：博士、硕士、本科或博士后');
    }

    if (input.teachingYearsMin !== undefined && input.teachingYearsMin < 0) {
      errors.push('最低教龄不能为负数');
    }

    if (input.ratingMin !== undefined && (input.ratingMin < 0 || input.ratingMin > 5)) {
      errors.push('最低评分必须在 0-5 之间');
    }

    if (input.priceMin !== undefined && input.priceMin < 0) {
      errors.push('最低价格不能为负数');
    }

    if (input.priceMax !== undefined && input.priceMin !== undefined && input.priceMax < input.priceMin) {
      errors.push('最高价格不能小于最低价格');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  static hasAnyFilter(input: RequirementInput): boolean {
    return !!(
      input.subject ||
      input.grade ||
      input.education ||
      input.teachingYearsMin ||
      input.keywords
    );
  }

  static getFilterDescription(input: RequirementInput): string[] {
    const descriptions: string[] = [];

    if (input.subject) {
      descriptions.push(`科目: ${input.subject}`);
    }
    if (input.grade) {
      descriptions.push(`年级: ${input.grade}`);
    }
    if (input.education) {
      descriptions.push(`学历要求: ${input.education}`);
    }
    if (input.teachingYearsMin !== undefined) {
      descriptions.push(`最低教龄: ${input.teachingYearsMin}年`);
    }
    if (input.keywords) {
      descriptions.push(`关键词: ${input.keywords}`);
    }

    return descriptions;
  }

  static describeConfidenceLevel(confidence: number): string {
    if (confidence >= 0.8) return '高';
    if (confidence >= 0.5) return '中';
    return '低';
  }

  static getSourceDescription(source: 'ai' | 'structured' | 'hybrid'): string {
    switch (source) {
      case 'ai':
        return 'AI智能解析';
      case 'structured':
        return '规则解析';
      case 'hybrid':
        return '混合解析';
      default:
        return '未知';
    }
  }
}
