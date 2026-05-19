#!/usr/bin/env node

import { Command } from 'commander';
import { initDatabase, closeDatabase } from '../utils/database';
import { TeacherDAO, CSVService } from '../dao';
import { TeacherCreateInput, TeacherUpdateInput, TeacherStatus } from '../models';
import { LLMService, getDefaultConfig, isConfigured } from '../services';

const program = new Command();

program
  .name('teacher-cli')
  .description('AI教师推荐系统 - 教师数据管理命令行工具')
  .version('1.0.0');

program
  .command('list')
  .description('列出所有教师')
  .option('-s, --status <status>', '按状态筛选 (定薪中/已定薪/已上课/不合作)')
  .option('-k, --keyword <keyword>', '关键词搜索')
  .action(async (options) => {
    try {
      await initDatabase();
      
      let teachers;
      if (options.keyword) {
        teachers = TeacherDAO.search(options.keyword);
      } else if (options.status) {
        teachers = TeacherDAO.findByStatus(options.status as TeacherStatus);
      } else {
        teachers = TeacherDAO.findAll();
      }
      
      if (teachers.length === 0) {
        console.log('暂无教师数据');
        return;
      }
      
      console.log(`\n📋 教师列表 (共 ${teachers.length} 位)\n`);
      console.log('ID   | 姓名   | 状态     | 可辅导科目                    | 最高学历');
      console.log('-'.repeat(90));
      
      teachers.forEach(teacher => {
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
      console.error('错误:', error instanceof Error ? error.message : '未知错误');
    } finally {
      closeDatabase();
    }
  });

program
  .command('get <id>')
  .description('查看特定教师的详细信息')
  .action(async (id) => {
    try {
      await initDatabase();
      
      const teacher = TeacherDAO.findById(parseInt(id));
      
      if (!teacher) {
        console.log(`未找到ID为 ${id} 的教师`);
        return;
      }
      
      console.log(`\n📝 教师详情\n`);
      console.log(`ID:        ${teacher.id}`);
      console.log(`姓名:      ${teacher.name}`);
      console.log(`状态:      ${teacher.status}`);
      console.log(`\n📚 学历信息:`);
      if (teacher.educationInfo.length === 0) {
        console.log('  (暂无学历信息)');
      } else {
        teacher.educationInfo.forEach(edu => {
          console.log(`  ${edu.level}: ${edu.school} - ${edu.major}`);
        });
      }
      console.log(`\n📝 配课必看: ${teacher.watchNotes || '-'}`);
      console.log(`\n🎯 可辅导领域: ${teacher.tutoringAreas || '-'}`);
      console.log(`\n📖 可辅导科目: ${teacher.tutoringSubjects || '-'}`);
      console.log(`\n💻 可辅导编程语言/科研工具: ${teacher.tutoringLanguages || '-'}`);
      console.log(`\n🌍 可辅导国际课程: ${teacher.tutoringInternational || '-'}`);
      console.log(`\n👤 自我介绍:`);
      console.log(`   ${teacher.selfIntro || '-'}`);
      
    } catch (error) {
      console.error('错误:', error instanceof Error ? error.message : '未知错误');
    } finally {
      closeDatabase();
    }
  });

program
  .command('add')
  .description('添加新教师')
  .option('--name <name>', '姓名', '')
  .option('--watch-notes <notes>', '配课必看')
  .option('--tutoring-areas <areas>', '可辅导领域')
  .option('--self-intro <intro>', '自我介绍')
  .option('--status <status>', '状态 (定薪中/已定薪/已上课/不合作)')
  .option('--bachelor-school <school>', '本科院校')
  .option('--bachelor-major <major>', '本科专业')
  .option('--master-school <school>', '硕士院校')
  .option('--master-major <major>', '硕士专业')
  .option('--doctoral-school <school>', '博士院校')
  .option('--doctoral-major <major>', '博士专业')
  .option('--postdoc-school <school>', '博士后院校')
  .option('--postdoc-research <research>', '博士后研究方向')
  .option('--tutoring-subjects <subjects>', '可辅导科目')
  .option('--tutoring-languages <languages>', '可辅导编程语言/科研工具')
  .option('--tutoring-international <courses>', '可辅导国际课程')
  .action(async (options) => {
    try {
      await initDatabase();
      
      if (!options.name) {
        console.log('错误: 姓名是必填项');
        return;
      }
      
      const input: TeacherCreateInput = {
        name: options.name,
        watchNotes: options.watchNotes,
        tutoringAreas: options.tutoringAreas,
        selfIntro: options.selfIntro,
        status: options.status as TeacherStatus,
        bachelorSchool: options.bachelorSchool,
        bachelorMajor: options.bachelorMajor,
        masterSchool: options.masterSchool,
        masterMajor: options.masterMajor,
        doctoralSchool: options.doctoralSchool,
        doctoralMajor: options.doctoralMajor,
        postdocSchool: options.postdocSchool,
        postdocResearch: options.postdocResearch,
        tutoringSubjects: options.tutoringSubjects,
        tutoringLanguages: options.tutoringLanguages,
        tutoringInternational: options.tutoringInternational,
      };
      
      const teacher = TeacherDAO.create(input);
      console.log(`✅ 教师添加成功! ID: ${teacher.id}`);
      
    } catch (error) {
      console.error('错误:', error instanceof Error ? error.message : '未知错误');
    } finally {
      closeDatabase();
    }
  });

program
  .command('update <id>')
  .description('更新教师信息')
  .option('--name <name>', '姓名')
  .option('--watch-notes <notes>', '配课必看')
  .option('--tutoring-areas <areas>', '可辅导领域')
  .option('--self-intro <intro>', '自我介绍')
  .option('--status <status>', '状态 (定薪中/已定薪/已上课/不合作)')
  .option('--bachelor-school <school>', '本科院校')
  .option('--bachelor-major <major>', '本科专业')
  .option('--master-school <school>', '硕士院校')
  .option('--master-major <major>', '硕士专业')
  .option('--doctoral-school <school>', '博士院校')
  .option('--doctoral-major <major>', '博士专业')
  .option('--postdoc-school <school>', '博士后院校')
  .option('--postdoc-research <research>', '博士后研究方向')
  .option('--tutoring-subjects <subjects>', '可辅导科目')
  .option('--tutoring-languages <languages>', '可辅导编程语言/科研工具')
  .option('--tutoring-international <courses>', '可辅导国际课程')
  .action(async (id, options) => {
    try {
      await initDatabase();
      
      const updates: Partial<TeacherCreateInput> = {};
      if (options.name) updates.name = options.name;
      if (options.watchNotes) updates.watchNotes = options.watchNotes;
      if (options.tutoringAreas) updates.tutoringAreas = options.tutoringAreas;
      if (options.selfIntro) updates.selfIntro = options.selfIntro;
      if (options.status) updates.status = options.status as TeacherStatus;
      if (options.bachelorSchool) updates.bachelorSchool = options.bachelorSchool;
      if (options.bachelorMajor) updates.bachelorMajor = options.bachelorMajor;
      if (options.masterSchool) updates.masterSchool = options.masterSchool;
      if (options.masterMajor) updates.masterMajor = options.masterMajor;
      if (options.doctoralSchool) updates.doctoralSchool = options.doctoralSchool;
      if (options.doctoralMajor) updates.doctoralMajor = options.doctoralMajor;
      if (options.postdocSchool) updates.postdocSchool = options.postdocSchool;
      if (options.postdocResearch) updates.postdocResearch = options.postdocResearch;
      if (options.tutoringSubjects) updates.tutoringSubjects = options.tutoringSubjects;
      if (options.tutoringLanguages) updates.tutoringLanguages = options.tutoringLanguages;
      if (options.tutoringInternational) updates.tutoringInternational = options.tutoringInternational;
      
      if (Object.keys(updates).length === 0) {
        console.log('请提供至少一个要更新的字段');
        return;
      }
      
      const teacherId = parseInt(id);
      const updateInput: TeacherUpdateInput = { id: teacherId, ...updates };
      const result = TeacherDAO.update(updateInput);
      
      if (result) {
        console.log(`✅ 教师ID ${id} 已更新`);
      } else {
        console.log(`❌ 未找到ID为 ${id} 的教师`);
      }
    } catch (error) {
      console.error('错误:', error instanceof Error ? error.message : '未知错误');
    } finally {
      closeDatabase();
    }
  });

program
  .command('delete <id>')
  .description('删除教师')
  .option('-f, --force', '强制删除，不询问')
  .action(async (id, options) => {
    try {
      await initDatabase();
      
      if (!options.force) {
        console.log('⚠️  警告: 此操作不可恢复!');
        console.log('如需确认，请使用 -f 参数');
        return;
      }
      
      const success = TeacherDAO.delete(parseInt(id));
      
      if (success) {
        console.log(`✅ 教师ID ${id} 已删除`);
      } else {
        console.log(`❌ 未找到ID为 ${id} 的教师`);
      }
    } catch (error) {
      console.error('❌ 删除失败:', error instanceof Error ? error.message : '未知错误');
    } finally {
      closeDatabase();
    }
  });

program
  .command('import <file>')
  .description('从CSV文件导入教师数据')
  .action(async (file) => {
    try {
      await initDatabase();
      
      console.log(`正在导入: ${file} ...\n`);
      const result = CSVService.importFromCSV(file);
      
      console.log(`导入完成!`);
      console.log(`✅ 成功: ${result.success} 条`);
      if (result.failed > 0) {
        console.log(`❌ 失败: ${result.failed} 条`);
        result.errors.forEach((err: string) => console.log(`   - ${err}`));
      }
    } catch (error) {
      console.error('❌ 导入失败:', error instanceof Error ? error.message : '未知错误');
    } finally {
      closeDatabase();
    }
  });

program
  .command('export <file>')
  .description('导出教师数据到CSV文件')
  .action(async (file) => {
    try {
      await initDatabase();
      
      const teachers = TeacherDAO.findAll();
      
      if (teachers.length === 0) {
        console.log('暂无教师数据可导出');
        return;
      }
      
      const success = CSVService.exportToCSV(teachers, file);
      
      if (success) {
        console.log(`✅ 成功导出 ${teachers.length} 条教师数据到: ${file}`);
      } else {
        console.log('❌ 导出失败');
      }
    } catch (error) {
      console.error('❌ 导出失败:', error instanceof Error ? error.message : '未知错误');
    } finally {
      closeDatabase();
    }
  });

program
  .command('template <file>')
  .description('生成CSV导入模板')
  .action(async (file) => {
    try {
      const success = CSVService.generateTemplate(file);
      
      if (success) {
        console.log(`✅ CSV模板文件已生成: ${file}`);
        console.log('\n💡 使用说明:');
        console.log('   1. 打开生成的CSV文件');
        console.log('   2. 在第二行之后添加您的教师数据');
        console.log('   3. 第一行是标题，请勿修改');
        console.log('   4. 保存后运行: npm run cli -- import "' + file + '"');
      } else {
        console.log('❌ 生成模板失败');
      }
    } catch (error) {
      console.error('❌ 生成模板失败:', error instanceof Error ? error.message : '未知错误');
    }
  });

program
  .command('clear')
  .description('清空所有教师数据')
  .option('-f, --force', '强制清空，不询问')
  .action(async (options) => {
    try {
      await initDatabase();
      
      if (!options.force) {
        console.log('⚠️  警告: 此操作将清空所有教师数据!');
        console.log('如需确认，请使用 -f 参数');
        return;
      }
      
      TeacherDAO.clear();
      console.log('✅ 所有教师数据已清空');
    } catch (error) {
      console.error('❌ 清空失败:', error instanceof Error ? error.message : '未知错误');
    } finally {
      closeDatabase();
    }
  });

program
  .command('stats')
  .description('显示数据统计')
  .action(async () => {
    try {
      await initDatabase();
      
      const teachers = TeacherDAO.findAll();
      const count = teachers.length;
      
      const statusCount = {
        '定薪中': 0,
        '已定薪': 0,
        '已上课': 0,
        '不合作': 0
      };
      
      teachers.forEach(t => {
        if (t.status in statusCount) {
          statusCount[t.status as keyof typeof statusCount]++;
        }
      });
      
      console.log(`\n📊 教师数据统计`);
      console.log(`总计: ${count} 位教师`);
      console.log('\n按状态统计:');
      console.log(`  定薪中: ${statusCount['定薪中']} 位`);
      console.log(`  已定薪: ${statusCount['已定薪']} 位`);
      console.log(`  已上课: ${statusCount['已上课']} 位`);
      console.log(`  不合作: ${statusCount['不合作']} 位`);
      
    } catch (error) {
      console.error('错误:', error instanceof Error ? error.message : '未知错误');
    } finally {
      closeDatabase();
    }
  });

program
  .command('test-api')
  .description('测试API连接是否正常')
  .action(async () => {
    console.log('\n🔍 正在测试 API 连接...\n');

    if (!isConfigured()) {
      console.log('❌ API 未配置');
      console.log('\n请在 .env 文件中设置以下环境变量:');
      console.log('   LLM_PROVIDER=openai|aliyun|tencent');
      console.log('   LLM_API_KEY=你的API密钥');
      console.log('   LLM_MODEL=gpt-3.5-turbo|qwen-plus|...');
      console.log('\n💡 或者运行: npm run cli -- env-setup');
      return;
    }

    const config = getDefaultConfig();
    const llmService = new LLMService(config);

    console.log(`📋 当前配置:`);
    console.log(`   提供商: ${config.provider}`);
    console.log(`   模型: ${config.model}`);
    console.log(`   API Key: ${config.apiKey.substring(0, 8)}...`);
    console.log('');

    try {
      const result = await llmService.testConnection();

      if (result.success) {
        console.log('✅ API 连接成功!');
        console.log(`\n   响应内容: ${result.response}`);
        console.log(`   响应延迟: ${result.latency}ms`);
      } else {
        console.log('❌ API 连接失败!');
        console.log(`\n   错误信息: ${result.error}`);
      }
    } catch (error) {
      console.log('❌ 测试过程出错!');
      console.log(`   ${error instanceof Error ? error.message : '未知错误'}`);
    }

    console.log('');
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
      teachers.forEach(teacher => {
        console.log(`[${teacher.id}] ${teacher.name} - ${teacher.tutoringSubjects || '-'}`);
      });
      
    } catch (error) {
      console.error('错误:', error instanceof Error ? error.message : '未知错误');
    } finally {
      closeDatabase();
    }
  });

program.parse();
