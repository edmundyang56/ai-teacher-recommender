
const { initDatabase, closeDatabase } = require('./src/utils/database.js');
const { TeacherDAO } = require('./src/dao/teacher.dao.js');

async function main() {
    console.log('🔄 初始化数据库初始化...\n');
    
    await initDatabase();
    
    TeacherDAO.clear();
    console.log('✅ 已清空旧数据\n');
    
    const sampleTeachers = [
        {
            name: '张老师',
            education: '硕士',
            teachingYears: 8,
            subjects: '数学,物理',
            interactivity: '高',
            strictness: '适中',
            funLevel: '生动',
            rating: 4.9,
            reviewCount: 128,
            successCases: 56,
            priceMin: 150,
            priceMax: 250
        },
        {
            name: '李老师',
            education: '博士',
            teachingYears: 10,
            subjects: '语文,英语',
            interactivity: '高',
            strictness: '严格',
            funLevel: '生动',
            rating: 4.8,
            reviewCount: 95,
            successCases: 42,
            priceMin: 180,
            priceMax: 280
        },
        {
            name: '王老师',
            education: '本科',
            teachingYears: 15,
            subjects: '化学,生物',
            interactivity: '中',
            strictness: '适中',
            funLevel: '平实',
            rating: 4.7,
            reviewCount: 203,
            successCases: 89,
            priceMin: 120,
            priceMax: 180
        },
        {
            name: '赵老师',
            education: '硕士',
            teachingYears: 5,
            subjects: '英语',
            interactivity: '高',
            strictness: '宽松',
            funLevel: '生动',
            rating: 4.6,
            reviewCount: 67,
            successCases: 28,
            priceMin: 100,
            priceMax: 180
        },
        {
            name: '刘老师',
            education: '博士',
            teachingYears: 20,
            subjects: '数学',
            interactivity: '中',
            strictness: '严格',
            funLevel: '平实',
            rating: 4.9,
            reviewCount: 312,
            successCases: 156,
            priceMin: 200,
            priceMax: 350
        }
    ];
    
    console.log('📝 添加教师数据...\n');
    
    sampleTeachers.forEach((teacher, index) => {
        const created = TeacherDAO.create(teacher);
        console.log(`   ✅ 添加 ${index + 1}. ${teacher.name} (ID: ${created.id})`);
    });
    
    console.log('\n' + '='.repeat(50));
    console.log(`🎉 成功添加 ${sampleTeachers.length} 位教师！`);
    console.log('='.repeat(50));
    
    const count = TeacherDAO.count();
    const teachers = TeacherDAO.findAll();
    const avgRating = teachers.reduce((sum, t) => sum + t.rating, 0) / count;
    
    console.log('\n📊 数据统计:');
    console.log(`   教师总数: ${count}`);
    console.log(`   平均评分: ${avgRating.toFixed(1)}`);
    
    console.log('\n📋 教师列表:');
    teachers.forEach(t => {
        console.log(`   [${t.id}] ${t.name} - ${t.subjects} - ⭐ ${t.rating} - ￥${t.priceMin}-${t.priceMax}`);
    });
    
    closeDatabase();
    
    console.log('\n✅ 初始化完成！\n');
    console.log('💡 数据库文件位置: data/teachers.db\n');
}

main().catch(console.error);
