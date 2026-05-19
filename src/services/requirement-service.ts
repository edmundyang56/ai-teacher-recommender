import { RequirementInput } from './requirement-parser';
import { StudentRequirement } from '../models';
import { RequirementParser } from './requirement-parser';

export interface RequirementContext {
  currentRequirement: RequirementInput;
  history: RequirementInput[];
  confidence: number;
  source: 'ai' | 'structured' | 'hybrid';
}

export class RequirementService {
  private static context: RequirementContext = {
    currentRequirement: {},
    history: [],
    confidence: 0,
    source: 'structured',
  };

  static getContext(): RequirementContext {
    return RequirementService.context;
  }

  static updateContext(input: RequirementInput, confidence: number, source: 'ai' | 'structured' | 'hybrid'): void {
    RequirementService.context.history.push({ ...RequirementService.context.currentRequirement });
    RequirementService.context.currentRequirement = { ...input };
    RequirementService.context.confidence = confidence;
    RequirementService.context.source = source;

    if (RequirementService.context.history.length > 10) {
      RequirementService.context.history = RequirementService.context.history.slice(-10);
    }
  }

  static clearContext(): void {
    RequirementService.context = {
      currentRequirement: {},
      history: [],
      confidence: 0,
      source: 'structured',
    };
  }

  static mergeRequirements(base: RequirementInput, additional: Partial<RequirementInput>): RequirementInput {
    return {
      ...base,
      ...additional,
    };
  }

  static getRequirementSummary(input: RequirementInput): string {
    const descriptions = RequirementParser.getFilterDescription(input);
    if (descriptions.length === 0) {
      return '暂无明确需求';
    }
    return descriptions.join(', ');
  }

  static suggestFollowUp(input: RequirementInput): string[] {
    const suggestions: string[] = [];

    if (!input.subject) {
      suggestions.push('请问您想辅导哪个科目？');
    }
    if (!input.education) {
      suggestions.push('对老师学历有要求吗？');
    }
    if (!input.keywords) {
      suggestions.push('需要哪些国际课程或编程语言？');
    }

    return suggestions;
  }
}
