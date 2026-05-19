#!/usr/bin/env node

import * as readline from 'readline';
import { initDatabase, closeDatabase } from '../utils/database';
import { TeacherDAO } from '../dao';
import { RequirementParser } from '../services';

export class InteractiveCLI {
  private rl: readline.Interface;
  private isRunning: boolean = false;
  private currentRequirement: any = {};

  constructor() {
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });
  }

  async start(): Promise<void> {
    await initDatabase();
    this.isRunning = true;

    console.log('\n' + '='.repeat(60));
    console.log('🤖 欢迎使用 AI教师推荐系统 - 交互式对话');
    console.log('='.repeat(60));
    console.log('\n💡 您可以用自然语言描述您的需求，例如：');
    console.log('   - "帮我找一位教Alevel数学的老师"');
    console.log('   - "我想要IB课程辅导老师"');
    console.log('   - "需要Python编程辅导"\n');
    console.log('📝 输入 "help" 查看帮助，输入 "quit" 退出\n');
    console.log('-'.repeat(60));

    await this.showPrompt();

    this.rl.on('line', async (input: string) => {
      const trimmedInput = input.trim();

      if (!trimmedInput) {
        await this.showPrompt();
        return;
      }

      await this.handleInput(trimmedInput);
    });
  }

  private async showPrompt(): Promise<void> {
    this.rl.question('\n请输入您的需求: ', async () => {});
  }

  private async handleInput(input: string): Promise<void> {
    const lowerInput = input.toLowerCase();

    if (['quit', 'exit', 'q'].includes(lowerInput)) {
      await this.handleQuit();
      return;
    }

    if (lowerInput === 'help' || lowerInput === 'h' || lowerInput === '?') {
      await this.showHelp();
      await this.showPrompt();
      return;
    }

    if (lowerInput === 'clear' || lowerInput === 'c') {
      this.currentRequirement = {};
      console.log('\n✅ 已清空当前需求\n');
      await this.showPrompt();
      return;
    }

    if (lowerInput === 'list' || lowerInput === 'l') {
      await this.showTeachers();
      await this.showPrompt();
      return;
    }

    await this.processInput(input);
    await this.showPrompt();
  }

  private async processInput(input: string): Promise<void> {
    console.log('\n🤔 正在分析您的需求...\n');

    try {
      const parsed = RequirementParser.structuredParse(input);
      this.currentRequirement = { ...this.currentRequirement, ...parsed };

      console.log('📋 解析结果:');
      const descriptions = RequirementParser.getFilterDescription(this.currentRequirement);
      
      if (descriptions.length > 0) {
        console.log('   已识别的需求:');
        descriptions.forEach(d => console.log(`   - ${d}`));
      } else {
        console.log('   ⚠️  未能识别到明确的需求条件');
      }
      console.log('');

    } catch (error) {
      console.error('\n❌ 处理失败:', error instanceof Error ? error.message : '未知错误\n');
    }
  }

  private async showTeachers(): Promise<void> {
    console.log('\n📚 所有教师列表:\n');
    
    const teachers = TeacherDAO.findAll();
    
    if (teachers.length === 0) {
      console.log('   暂无教师数据');
      return;
    }
    
    console.log('ID   | 姓名   | 状态     | 可辅导科目                    | 最高学历');
    console.log('-'.repeat(90));
    
    teachers.forEach(teacher => {
      const name = teacher.name.padEnd(6);
      const status = teacher.status.padEnd(8);
      const subjects = teacher.tutoringSubjects.length > 30 
        ? teacher.tutoringSubjects.substring(0, 30) + '...' 
        : teacher.tutoringSubjects;
      const education = teacher.educationInfo.length > 0 
        ? teacher.educationInfo[teacher.educationInfo.length - 1].level 
        : '-';
      
      console.log(
        `${String(teacher.id).padStart(4)} | ${name} | ${status} | ${subjects} | ${education}`
      );
    });
    console.log('');
  }

  private async showHelp(): Promise<void> {
    console.log('\n📖 帮助信息:');
    console.log('='.repeat(50));
    console.log('命令:');
    console.log('  help, h, ?    - 显示帮助信息');
    console.log('  list, l       - 显示所有教师');
    console.log('  clear, c      - 清空当前需求');
    console.log('  quit, exit, q - 退出程序');
    console.log('');
    console.log('示例:');
    console.log('  "帮我找Alevel数学老师"');
    console.log('  "需要IB物理辅导"');
    console.log('  "Python编程辅导"');
    console.log('='.repeat(50) + '\n');
  }

  private async handleQuit(): Promise<void> {
    console.log('\n👋 感谢使用，再见！\n');
    this.isRunning = false;
    this.rl.close();
    closeDatabase();
    process.exit(0);
  }
}

export async function startInteractiveCLI(): Promise<void> {
  const cli = new InteractiveCLI();
  await cli.start();
}

if (require.main === module) {
  startInteractiveCLI().catch((error) => {
    console.error('启动交互式CLI失败:', error);
    process.exit(1);
  });
}
