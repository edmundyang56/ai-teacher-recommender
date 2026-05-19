const { initDatabase, closeDatabase } = require('./dist/utils/database');
const { TeacherDAO } = require('./dist/dao/teacher.dao');

async function main() {
  console.log('🔄 初始化数据库...\n');
  
  await initDatabase();
  TeacherDAO.clear();
  console.log('✅ 已清空旧数据\n');
  
  const teachers = [
    {
      name: '张博士',
      status: '已定薪',
      watchNotes: '需要有微积分基础',
      tutoringAreas: '数学,物理',
      selfIntro: '清华大学数学系博士毕业，8年国际课程教学经验',
      doctoralSchool: '清华大学',
      doctoralMajor: '数学',
      masterSchool: '清华大学',
      masterMajor: '应用数学',
      bachelorSchool: '北京大学',
      bachelorMajor: '数学与应用数学',
      tutoringSubjects: 'Alevel数学,Alevel物理,IB数学,微积分,线性代数',
      tutoringLanguages: 'Python,Matlab,Mathematica',
      tutoringInternational: 'Alevel,IB,AP',
    },
    {
      name: '李老师',
      status: '已上课',
      watchNotes: '擅长IB英语',
      tutoringAreas: '英语,文学',
      selfIntro: '牛津大学英语文学硕士，5年英语教学经验',
      masterSchool: '牛津大学',
      masterMajor: '英语文学',
      bachelorSchool: '复旦大学',
      bachelorMajor: '英语',
      tutoringSubjects: 'IB英语,雅思,托福,学术写作',
      tutoringLanguages: '',
      tutoringInternational: 'IB,IGCSE',
    },
    {
      name: '王教授',
      status: '定薪中',
      watchNotes: '需要提前一周预约',
      tutoringAreas: '化学,生物',
      selfIntro: 'MIT化学博士，研究方向为生物化学',
      doctoralSchool: '麻省理工学院',
      doctoralMajor: '化学',
      masterSchool: '清华大学',
      masterMajor: '化学',
      bachelorSchool: '中国科学技术大学',
      bachelorMajor: '化学',
      tutoringSubjects: 'AP化学,IB化学,Alevel化学,生物化学',
      tutoringLanguages: 'Python,R',
      tutoringInternational: 'AP,IB,Alevel',
    }
  ];
  
  console.log('📝 添加教师数据...\n');
  
  teachers.forEach(t => {
    TeacherDAO.create(t);
    console.log('✅ 添加:', t.name);
  });
  
  const count = TeacherDAO.count();
  console.log('\n' + '='.repeat(50));
  console.log(`🎉 成功添加 ${teachers.length} 位教师！`);
  console.log(`📊 总计: ${count} 位教师`);
  console.log('='.repeat(50) + '\n');
  
  closeDatabase();
}

main().catch(console.error);
