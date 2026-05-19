import { RequirementParser, RequirementInput } from '../src/services/requirement-parser';
import { MatchingAlgorithm } from '../src/services/matching-algorithm';
import { ReasonGenerator } from '../src/services/reason-generator';
import { Teacher } from '../src/models';
import { initDatabase, closeDatabase } from '../src/utils/database';
import { TeacherDAO } from '../src/dao/teacher.dao';
import { RecommendationService } from '../src/services/recommendation-service';
import * as path from 'path';
import * as fs from 'fs';

const TEST_DB_PATH = path.join(__dirname, 'test-phase2.db');

describe('RequirementParser', () => {
  beforeAll(async () => {
    await initDatabase(TEST_DB_PATH);
  });

  afterAll(() => {
    closeDatabase();
    if (fs.existsSync(TEST_DB_PATH)) {
      fs.unlinkSync(TEST_DB_PATH);
    }
  });

  beforeEach(() => {
    TeacherDAO.clear();
  });

  describe('parse', () => {
    it('should parse minimal input', () => {
      const input: RequirementInput = { subject: '数学' };
      const result = RequirementParser.parse(input);
      
      expect(result.subject).toBe('数学');
      expect(result.createdAt).toBeDefined();
    });

    it('should parse full input', () => {
      const input: RequirementInput = {
        subject: '数学',
        grade: '高三',
        education: '硕士',
        teachingYearsMin: 3,
        interactivity: '高',
        strictness: '严格',
        funLevel: '生动',
        ratingMin: 4.0,
        priceMin: 100,
        priceMax: 200,
        availableTime: '周末',
        keywords: '高考冲刺',
      };
      
      const result = RequirementParser.parse(input);
      
      expect(result.subject).toBe('数学');
      expect(result.grade).toBe('高三');
      expect(result.educationRequired).toBe('硕士');
      expect(result.teachingYearsMin).toBe(3);
      expect(result.interactivity).toBe('高');
      expect(result.strictness).toBe('严格');
      expect(result.funLevel).toBe('生动');
      expect(result.ratingMin).toBe(4.0);
      expect(result.priceMin).toBe(100);
      expect(result.priceMax).toBe(200);
    });
  });

  describe('validate', () => {
    it('should validate correct input', () => {
      const input: RequirementInput = {
        subject: '数学',
        education: '硕士',
        ratingMin: 4.5,
        priceMin: 100,
        priceMax: 200,
      };
      
      const result = RequirementParser.validate(input);
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject invalid education', () => {
      const input: RequirementInput = { education: '中学' } as any;
      const result = RequirementParser.validate(input);
      
      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it('should reject negative years', () => {
      const input: RequirementInput = { teachingYearsMin: -1 };
      const result = RequirementParser.validate(input);
      
      expect(result.valid).toBe(false);
    });

    it('should reject invalid interactivity', () => {
      const input: RequirementInput = { interactivity: '很高' } as any;
      const result = RequirementParser.validate(input);
      
      expect(result.valid).toBe(false);
    });

    it('should reject rating out of range', () => {
      const input: RequirementInput = { ratingMin: 6 };
      const result = RequirementParser.validate(input);
      
      expect(result.valid).toBe(false);
    });

    it('should reject priceMax < priceMin', () => {
      const input: RequirementInput = { priceMin: 200, priceMax: 100 };
      const result = RequirementParser.validate(input);
      
      expect(result.valid).toBe(false);
    });
  });

  describe('hasAnyFilter', () => {
    it('should return true when filter exists', () => {
      const input: RequirementInput = { subject: '数学' };
      expect(RequirementParser.hasAnyFilter(input)).toBe(true);
    });

    it('should return false for empty input', () => {
      const input: RequirementInput = {};
      expect(RequirementParser.hasAnyFilter(input)).toBe(false);
    });
  });

  describe('getFilterDescription', () => {
    it('should return descriptions for all filters', () => {
      const input: RequirementInput = {
        subject: '数学',
        education: '硕士',
        ratingMin: 4.5,
        priceMin: 100,
        priceMax: 200,
      };
      
      const descriptions = RequirementParser.getFilterDescription(input);
      
      expect(descriptions).toContain('科目: 数学');
      expect(descriptions).toContain('学历要求: 硕士');
      expect(descriptions).toContain('最低评分: 4.5分');
      expect(descriptions).toContain('价格区间: 100 - 200元/小时');
    });
  });
});

describe('MatchingAlgorithm', () => {
  const mockTeacher: Teacher = {
    id: 1,
    name: '测试教师',
    gender: '男',
    phone: '13800138000',
    email: 'test@example.com',
    education: '硕士',
    teachingYears: 5,
    subjects: '数学,物理',
    school: '北京大学',
    interactivity: '高',
    strictness: '严格',
    funLevel: '生动',
    rating: 4.8,
    reviewCount: 100,
    successCases: 50,
    tags: '耐心,负责',
    taughtHours: 1000,
    problemCourses: 2,
    priceMin: 150,
    priceMax: 200,
    availableTimes: '周末,晚上',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  it('should calculate perfect match', () => {
    const requirement = {
      id: 1,
      subject: '数学',
      educationRequired: '硕士',
      teachingYearsMin: 3,
      interactivity: '高',
      strictness: '严格',
      funLevel: '生动',
      ratingMin: 4.0,
      priceMin: 100,
      priceMax: 250,
      availableTime: '周末',
      createdAt: new Date().toISOString(),
    };
    
    const score = MatchingAlgorithm.calculateMatchScore(mockTeacher, requirement);
    
    expect(score.totalScore).toBeGreaterThan(0.8);
    expect(score.breakdown).toBeDefined();
    expect(score.breakdown.basicInfoScore).toBeGreaterThan(0.9);
  });

  it('should calculate partial match for different subject', () => {
    const requirement = {
      id: 1,
      subject: '英语',
      createdAt: new Date().toISOString(),
    };
    
    const score = MatchingAlgorithm.calculateMatchScore(mockTeacher, requirement);
    
    expect(score.breakdown.basicInfoScore).toBeLessThan(1);
  });

  it('should handle missing requirement fields', () => {
    const requirement = {
      id: 1,
      createdAt: new Date().toISOString(),
    };
    
    const score = MatchingAlgorithm.calculateMatchScore(mockTeacher, requirement);
    
    expect(score.totalScore).toBeGreaterThan(0);
    expect(score.breakdown.basicInfoScore).toBeGreaterThan(0);
  });

  it('should penalize high price', () => {
    const teacher: Teacher = { ...mockTeacher, priceMin: 500, priceMax: 600 };
    const requirement = {
      id: 1,
      priceMax: 300,
      createdAt: new Date().toISOString(),
    };
    
    const score = MatchingAlgorithm.calculateMatchScore(teacher, requirement);
    
    expect(score.breakdown.priceScore).toBeLessThan(0.6);
  });

  it('should sort by score correctly', () => {
    const results = [
      { teacher: mockTeacher, score: { totalScore: 0.6, breakdown: {} as any } },
      { teacher: { ...mockTeacher, id: 2, name: '教师2' }, score: { totalScore: 0.9, breakdown: {} as any } },
      { teacher: { ...mockTeacher, id: 3, name: '教师3' }, score: { totalScore: 0.75, breakdown: {} as any } },
    ];
    
    const sorted = MatchingAlgorithm.sortByMatchScore(results);
    
    expect(sorted[0].score.totalScore).toBe(0.9);
    expect(sorted[1].score.totalScore).toBe(0.75);
    expect(sorted[2].score.totalScore).toBe(0.6);
  });

  it('should get top N matches', () => {
    const results = [
      { teacher: { ...mockTeacher, id: 1 }, score: { totalScore: 0.6, breakdown: {} as any } },
      { teacher: { ...mockTeacher, id: 2 }, score: { totalScore: 0.9, breakdown: {} as any } },
      { teacher: { ...mockTeacher, id: 3 }, score: { totalScore: 0.75, breakdown: {} as any } },
      { teacher: { ...mockTeacher, id: 4 }, score: { totalScore: 0.8, breakdown: {} as any } },
    ];
    
    const top2 = MatchingAlgorithm.getTopMatches(results, 2);
    
    expect(top2).toHaveLength(2);
    expect(top2[0].score.totalScore).toBe(0.9);
    expect(top2[1].score.totalScore).toBe(0.8);
  });
});

describe('ReasonGenerator', () => {
  const mockTeacher: Teacher = {
    id: 1,
    name: '张老师',
    gender: '男',
    phone: '13800138000',
    email: 'zhang@example.com',
    education: '硕士',
    teachingYears: 5,
    subjects: '数学,物理',
    school: '北京大学',
    interactivity: '高',
    strictness: '严格',
    funLevel: '生动',
    rating: 4.8,
    reviewCount: 100,
    successCases: 50,
    tags: '耐心,负责',
    taughtHours: 1000,
    problemCourses: 2,
    priceMin: 150,
    priceMax: 200,
    availableTimes: '周末,晚上',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const mockMatchResult = {
    teacher: mockTeacher,
    score: {
      totalScore: 0.9,
      breakdown: {
        basicInfoScore: 0.95,
        teachingStyleScore: 0.9,
        ratingScore: 0.95,
        priceScore: 0.9,
        timeScore: 0.85,
      },
    },
  };

  it('should generate reason with high match', () => {
    const requirement = {
      id: 1,
      subject: '数学',
      createdAt: new Date().toISOString(),
    };
    
    const reason = ReasonGenerator.generate(mockMatchResult, requirement);
    
    expect(reason).toContain('张老师');
    expect(reason.length).toBeGreaterThan(10);
  });

  it('should include subject match in reason', () => {
    const requirement = {
      id: 1,
      subject: '数学',
      createdAt: new Date().toISOString(),
    };
    
    const reason = ReasonGenerator.generate(mockMatchResult, requirement);
    
    expect(reason).toContain('数学');
  });

  it('should include rating in reason when high', () => {
    const requirement = {
      id: 1,
      createdAt: new Date().toISOString(),
    };
    
    const reason = ReasonGenerator.generate(mockMatchResult, requirement);
    
    expect(reason).toContain('4.8');
  });

  it('should generate quick reason', () => {
    const reason = ReasonGenerator.generateQuickReason(mockTeacher, 0.9);
    
    expect(reason).toContain('高度匹配');
    expect(reason.length).toBeGreaterThan(0);
  });
});

describe('RecommendationService', () => {
  beforeAll(async () => {
    await initDatabase(TEST_DB_PATH);
  });

  afterAll(() => {
    closeDatabase();
  });

  beforeEach(() => {
    TeacherDAO.clear();
    TeacherDAO.create({ name: '教师A', education: '博士', teachingYears: 8, subjects: '数学', rating: 4.9, priceMin: 200, priceMax: 300 });
    TeacherDAO.create({ name: '教师B', education: '硕士', teachingYears: 5, subjects: '数学,英语', rating: 4.5, priceMin: 150, priceMax: 200 });
    TeacherDAO.create({ name: '教师C', education: '本科', teachingYears: 3, subjects: '英语', rating: 4.2, priceMin: 100, priceMax: 150 });
  });

  describe('recommend', () => {
    it('should return recommendations', () => {
      const requirement = RequirementParser.parse({ subject: '数学' });
      
      const results = RecommendationService.recommend(requirement);
      
      expect(results.length).toBeGreaterThan(0);
      expect(results[0].matchScore).toBeDefined();
      expect(results[0].matchReason).toBeDefined();
      expect(results[0].rank).toBeDefined();
    });

    it('should sort by match score', () => {
      const requirement = RequirementParser.parse({ subject: '数学' });
      
      const results = RecommendationService.recommend(requirement);
      
      for (let i = 1; i < results.length; i++) {
        expect(results[i - 1].matchScore).toBeGreaterThanOrEqual(results[i].matchScore);
      }
    });

    it('should respect topN limit', () => {
      const requirement = RequirementParser.parse({});
      
      const results = RecommendationService.recommend(requirement, { topN: 2 });
      
      expect(results.length).toBeLessThanOrEqual(2);
    });

    it('should respect minScore filter', () => {
      const requirement = RequirementParser.parse({});
      
      const results = RecommendationService.recommend(requirement, { minScore: 0.9 });
      
      results.forEach(r => {
        expect(r.matchScore).toBeGreaterThanOrEqual(0.9);
      });
    });

    it('should return empty for no matching teachers', () => {
      const requirement = RequirementParser.parse({ subject: '不存在的科目' });
      
      const results = RecommendationService.recommend(requirement);
      
      expect(results.length).toBe(0);
    });
  });

  describe('getMatchScoreDetails', () => {
    it('should return match details for valid teacher', () => {
      const requirement = RequirementParser.parse({ subject: '数学' });
      
      const result = RecommendationService.getMatchScoreDetails(1, requirement);
      
      expect(result).not.toBeNull();
      expect(result?.score).toBeDefined();
      expect(result?.teacher).toBeDefined();
    });

    it('should return null for invalid teacher', () => {
      const requirement = RequirementParser.parse({});
      
      const result = RecommendationService.getMatchScoreDetails(999, requirement);
      
      expect(result).toBeNull();
    });
  });
});
