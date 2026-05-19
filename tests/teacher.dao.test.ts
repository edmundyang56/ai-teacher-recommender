import { initDatabase, closeDatabase, getDatabase } from '../src/utils/database';
import { TeacherDAO } from '../src/dao/teacher.dao';
import { TeacherCreateInput } from '../src/models';
import * as fs from 'fs';
import * as path from 'path';

const TEST_DB_PATH = path.join(__dirname, 'test.db');

describe('TeacherDAO', () => {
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

  describe('create', () => {
    it('should create a teacher with required fields', () => {
      const input: TeacherCreateInput = { name: '张老师' };
      const teacher = TeacherDAO.create(input);
      
      expect(teacher.id).toBeGreaterThan(0);
      expect(teacher.name).toBe('张老师');
      expect(teacher.education).toBe('本科');
      expect(teacher.teachingYears).toBe(0);
    });

    it('should create a teacher with all fields', () => {
      const input: TeacherCreateInput = {
        name: '李老师',
        gender: '女',
        phone: '13800138000',
        email: 'li@example.com',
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
        priceMin: 100,
        priceMax: 200,
        availableTimes: '周末',
      };
      
      const teacher = TeacherDAO.create(input);
      
      expect(teacher.name).toBe('李老师');
      expect(teacher.gender).toBe('女');
      expect(teacher.education).toBe('硕士');
      expect(teacher.teachingYears).toBe(5);
      expect(teacher.subjects).toBe('数学,物理');
      expect(teacher.rating).toBe(4.8);
      expect(teacher.priceMin).toBe(100);
      expect(teacher.priceMax).toBe(200);
    });
  });

  describe('findById', () => {
    it('should find a teacher by id', () => {
      const created = TeacherDAO.create({ name: '王老师' });
      const found = TeacherDAO.findById(created.id);
      
      expect(found).not.toBeNull();
      expect(found?.name).toBe('王老师');
    });

    it('should return null for non-existent id', () => {
      const found = TeacherDAO.findById(99999);
      expect(found).toBeNull();
    });
  });

  describe('findAll', () => {
    it('should return all teachers', () => {
      TeacherDAO.create({ name: '教师A' });
      TeacherDAO.create({ name: '教师B' });
      TeacherDAO.create({ name: '教师C' });
      
      const teachers = TeacherDAO.findAll();
      expect(teachers.length).toBe(3);
    });

    it('should return empty array when no teachers', () => {
      const teachers = TeacherDAO.findAll();
      expect(teachers).toEqual([]);
    });
  });

  describe('update', () => {
    it('should update teacher fields', () => {
      const created = TeacherDAO.create({ name: '原名称' });
      const updated = TeacherDAO.update({ id: created.id, name: '新名称', rating: 4.5 });
      
      expect(updated).not.toBeNull();
      expect(updated?.name).toBe('新名称');
      expect(updated?.rating).toBe(4.5);
    });

    it('should return null for non-existent id', () => {
      const updated = TeacherDAO.update({ id: 99999, name: '测试' });
      expect(updated).toBeNull();
    });
  });

  describe('delete', () => {
    it('should delete a teacher', () => {
      const created = TeacherDAO.create({ name: '待删除' });
      const result = TeacherDAO.delete(created.id);
      
      expect(result).toBe(true);
      expect(TeacherDAO.findById(created.id)).toBeNull();
    });

    it('should return false for non-existent id', () => {
      const result = TeacherDAO.delete(99999);
      expect(result).toBe(false);
    });
  });

  describe('count', () => {
    it('should return correct count', () => {
      expect(TeacherDAO.count()).toBe(0);
      
      TeacherDAO.create({ name: '教师1' });
      TeacherDAO.create({ name: '教师2' });
      
      expect(TeacherDAO.count()).toBe(2);
    });
  });

  describe('findWithFilter', () => {
    beforeEach(() => {
      TeacherDAO.create({ name: '教师A', education: '博士', subjects: '数学', rating: 4.9 });
      TeacherDAO.create({ name: '教师B', education: '硕士', subjects: '英语', rating: 4.5 });
      TeacherDAO.create({ name: '教师C', education: '本科', subjects: '数学,物理', rating: 4.0 });
    });

    it('should filter by education', () => {
      const teachers = TeacherDAO.findWithFilter({ education: '博士' });
      expect(teachers.length).toBe(1);
      expect(teachers[0].name).toBe('教师A');
    });

    it('should filter by subjects', () => {
      const teachers = TeacherDAO.findWithFilter({ subjects: '数学' });
      expect(teachers.length).toBe(2);
    });

    it('should filter by rating', () => {
      const teachers = TeacherDAO.findWithFilter({ rating: 4.5 });
      expect(teachers.length).toBe(2);
    });
  });
});
