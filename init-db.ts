import { initDatabase, closeDatabase } from './src/utils/database';
import { TeacherDAO } from './src/dao';

async function initSampleData() {
  console.log('🔄 初始化数据库...\n');
  
  await initDatabase();
  
  // 清空现有数据
  TeacherDAO.clear();
  console.log('✅ 已清空旧数据\n');
  
  // 添加示例教师
  const sampleTeachers = [
    {
      name: '张老师',
      gender: '男',
      age: 35,
      education: '硕士',
      university: '清华大学',
      teachingYears: 8,
      subjects: '数学,物理',
      grades: '初中,高中',
      interactivity: '高',
      strictness: '适中',
      funLevel: '生动',
      rating: 4.9,
      reviewCount: 128,
      successCases: 56,
      priceMin: 150,
      priceMax: 250,
      availableTimes: '周末全天,工作日晚上',
      bio: '多年教学经验，擅长启发式教学，激发学生学习兴趣',
      motto: '教学相长'
    },
    {
      name: '李老师',
      gender: '女',
      age: 30,
      education: '博士',
      university: '北京大学',
      teachingYears: 10,
      subjects: '语文,英语',
      grades: '小学,初中',
      interactivity: '高',
      strictness: '严格',
      funLevel: '生动',
      rating: 4.8,
      reviewCount: 95,
      successCases: 42,
      priceMin: 180,
      priceMax: 280,
      availableTimes: '周末全天',
      bio: '注重培养学生的语言表达能力，课堂气氛活跃',
      motto: '语言是思想的载体'
    },
    {
      name: '王老师',
      gender: '男',
      age: 40,
      education: '本科',
      university: '复旦大学',
      teachingYears: 15,
      subjects: '化学,生物',
      grades: '高中',
      interactivity: '中',
      strictness: '适中',
      funLevel: '平实',
      rating: 4.7,
      reviewCount: 203,
      successCases: 89,
      priceMin: 120,
      priceMax: 180,
      availableTimes: '工作日全天',
      bio: '严谨的教学风格，扎实的专业知识',
      motto: '科学无捷径'
    },
    {
      name: '赵老师',
      gender: '女',
      age: 28,
      education: '硕士',
      university: '浙江大学',
      teachingYears: 5,
      subjects: '英语',
      grades: '初中,高中',
      interactivity: '高',
      strictness: '宽松',
      funLevel: '生动',
      rating: 4.6,
      reviewCount: 67,
      successCases: 28,
      priceMin: 100,
      priceMax: 180,
      availableTimes: '周末全天',
      bio: '教学方法新颖，课堂生动有趣',
      motto: '兴趣是最好的老师'
    },
    {
      name: '刘老师',
      gender: '男',
      age: 45,
      education: '博士',
      university: '上海交通大学',
      teachingYears: 20,
      subjects: '数学',
      grades: '高中',
      interactivity: '中',
      strictness: '严格',
      funLevel: '平实',
      rating: 4.9,
      reviewCount: 312,
      successCases: 156,
      priceMin: 200,
      priceMax: 350,
      availableTimes: '周末全天',
      bio: '资深教师，教学成绩突出',
      motto: '严谨治学'
    }
  ];
  
  console.log('📝 添加教师数据...');
  
  sampleTeachers.forEach((teacher, index) => {
    const created = TeacherDAO.create(teacher);
    console.log(`   ✅ 添加 ${index + 1}. ${teacher.name} (ID: ${created.id})`);
  });
  
  console.log('\n' + '='.repeat(50));
  console.log(`🎉 成功添加 ${sampleTeachers.length} 位教师！`);
  console.log('='.repeat(50) + '\n');
  
  // 显示统计
  const count = TeacherDAO.count();
  const teachers = TeacherDAO.findAll();
  const avgRating = teachers.reduce((sum, t) => sum + t.rating, 0) / count;
  
  console.log('📊 数据统计:');
  console.log(`   教师总数: ${count}`);
  console.log(`   平均评分: ${avgRating.toFixed(1)}`);
  
  // 显示列表预览
  console.log('\n📋 教师列表:');
  teachers.forEach(t => {
    console.log(`   [${t.id}] ${t.name} - ${t.subjects} - ⭐ ${t.rating}`);
  });
  
  closeDatabase();
  
  console.log('\n✅ 初始化完成！');
  console.log('\n接下来您可以:');
  console.log('  1. 运行 npm run cli -- list    - 查看教师列表');
  console.log('  2. 运行 npm run cli -- add     - 添加新教师');
  console.log('  3. 运行 npm run cli -- help    - 查看所有命令');
  console.log('  4. 使用 Excel 导入/导出数据');
}

initSampleData().catch(console.error);
