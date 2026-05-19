#!/usr/bin/env node

import { Command } from 'commander';
import { initDatabase, closeDatabase } from '../utils/database';
import { TeacherDAO } from '../dao';
import { RecommendationService } from '../services';
import { MatchingAlgorithm } from '../services';

const program = new Command();

program
  .name('recommend-cli')
  .description('AI教师推荐系统 - 智能推荐命令行工具')
  .version('1.0.0');

program
  .command('find')
  .description('根据条件推荐教师')
  .option('-s, --subject <subject>', '授课科目')
  .option('-g, --grade <grade>', '年级')
  .option('-e, --education <education>', '学历要求 (博士/硕士/本科)')
  .option('-k, --keywords <keywords>', '关键词 (Alevel/IB/AP/编程等)')
  .option('-n, --top-n <count>', '返回数量', parseInt)
  .action(async (options) => {
    try {
      await initDatabase();
      
      const teachers = TeacherDAO.findAll();
      
      if (teachers.length === 0) {
        console.log('暂无教师数据');
        return;
      }
      
      const requirement: any = {
        id: 0,
        subject: options.subject,
        grade: options.grade,
        educationRequired: options.education,
        keywords: options.keywords,
        createdAt: new Date().toISOString(),
      };
      
      const results = RecommendationService.recommend(requirement, {
        topN: options.topN || 10,
      });
      
      displayRecommendations(results);
      
    } catch (error) {
      console.error('❌ 推荐失败:', error instanceof Error ? error.message : '未知错误');
    } finally {
      closeDatabase();
    }
  });

program
  .command('top')
  .description('查看所有教师列表')
  .option('-n, --count <count>', '返回数量', parseInt)
  .action(async (options) => {
    try {
      await initDatabase();
      
      const teachers = TeacherDAO.findAll();
      
      if (teachers.length === 0) {
        console.log('暂无教师数据');
        return;
      }
      
      console.log('\n========== 教师列表 ==========\n');
      console.log('ID   | 姓名   | 状态     | 可辅导科目                    | 最高学历');
      console.log('-'.repeat(90));
      
      teachers.slice(0, options.count || teachers.length).forEach(teacher => {
        const name = teacher.name.padEnd(6);
        const status = teacher.status.padEnd(8);
        const subjects = teacher.tutoringSubjects.length > 30 
          ? teacher.tutoringSubjects.substring(0, 30) + '...' 
          : teacher.tutoringSubjects.padEnd(30);
        const education = teacher.educationInfo.length > 0 
          ? teacher.educationInfo[teacher.educationInfo.length - 1].level 
          : '-';
        
        console.log(
          `${String(teacher.id).padStart(4)} | ${name} | ${status} | ${subjects} | ${education}`
        );
      });
      console.log('');
      
    } catch (error) {
      console.error('❌ 查询失败:', error instanceof Error ? error.message : '未知错误');
    } finally {
      closeDatabase();
    }
  });

program
  .command('search <keyword>')
  .description('搜索教师')
  .action(async (keyword) => {
    try {
      await initDatabase();
      
      const teachers = TeacherDAO.search(keyword);
      
      if (teachers.length === 0) {
        console.log(`未找到包含 "${keyword}" 的教师`);
        return;
      }
      
      console.log(`\n🔍 搜索 "${keyword}" 的结果 (${teachers.length} 条)\n`);
      console.log('ID   | 姓名   | 状态     | 可辅导科目');
      console.log('-'.repeat(70));
      
      teachers.forEach(teacher => {
        console.log(
          `${String(teacher.id).padStart(4)} | ${teacher.name.padEnd(6)} | ${teacher.status.padEnd(8)} | ${teacher.tutoringSubjects || '-'}`
        );
      });
      console.log('');
      
    } catch (error) {
      console.error('❌ 搜索失败:', error instanceof Error ? error.message : '未知错误');
    } finally {
      closeDatabase();
    }
  });

program
  .command('filter')
  .description('按条件筛选教师')
  .option('--status <status>', '状态 (定薪中/已定薪/已上课/不合作)')
  .action(async (options) => {
    try {
      await initDatabase();
      
      let teachers;
      if (options.status) {
        teachers = TeacherDAO.findByStatus(options.status as any);
      } else {
        teachers = TeacherDAO.findAll();
      }
      
      if (teachers.length === 0) {
        console.log('未找到符合条件的教师');
        return;
      }
      
      console.log(`\n筛选结果 (${teachers.length} 条)\n`);
      teachers.forEach(teacher => {
        console.log(`[${teacher.id}] ${teacher.name} - ${teacher.tutoringSubjects || '-'}`);
      });
      
    } catch (error) {
      console.error('❌ 筛选失败:', error instanceof Error ? error.message : '未知错误');
    } finally {
      closeDatabase();
    }
  });

function displayRecommendations(recommendations: any[]) {
  if (recommendations.length === 0) {
    console.log('\n⚠️  未找到符合条件的教师');
    console.log('提示: 请尝试放宽筛选条件');
    return;
  }
  
  console.log('\n========== 教师推荐结果 ==========\n');
  console.log(`找到 ${recommendations.length} 位推荐教师:\n`);
  console.log('排名 | 匹配度 | 姓名   | 状态     | 可辅导科目');
  console.log('-'.repeat(75));
  
  recommendations.forEach(rec => {
    const scoreBar = getScoreBar(rec.matchScore);
    const subjects = rec.teacher.tutoringSubjects.length > 20 
      ? rec.teacher.tutoringSubjects.substring(0, 20) + '...' 
      : rec.teacher.tutoringSubjects;
    
    console.log(
      `${String(rec.rank).padStart(4)} | ${scoreBar} ${(rec.matchScore * 100).toFixed(0)}% | ` +
      `${rec.teacher.name.padEnd(6)} | ${rec.teacher.status.padEnd(8)} | ${subjects}`
    );
  });
  
  console.log('\n========== 推荐理由 ==========\n');
  recommendations.slice(0, 3).forEach((rec, index) => {
    console.log(`${index + 1}. [${rec.teacher.name}] ${rec.matchReason}`);
  });
  console.log('');
}

function getScoreBar(score: number): string {
  const filled = Math.round(score * 10);
  const empty = 10 - filled;
  return '█'.repeat(filled) + '░'.repeat(empty);
}

program.parse();
