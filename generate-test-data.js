const fs = require('fs');
const path = require('path');

const surnames = ['张', '王', '李', '刘', '陈', '杨', '黄', '赵', '周', '吴', '徐', '孙', '马', '朱', '胡', '郭', '何', '林', '罗', '高'];
const givenNames = ['伟', '芳', '娜', '敏', '静', '丽', '强', '磊', '军', '洋', '勇', '艳', '杰', '涛', '明', '超', '秀英', '桂英', '丹', '萍', '华', '红', '玉兰', '玉珍', '建国', '志强', '志强', '文杰', '子轩', '浩宇', '浩然', '梓涵', '一诺', '欣怡', '子墨', '宇轩', '雨萱', '浩然', '子涵'];

const statuses = ['已定薪', '已上课', '定薪中', '不合作'];

const bachelorSchools = ['北京大学', '清华大学', '复旦大学', '上海交通大学', '浙江大学', '南京大学', '中国人民大学', '中国科学技术大学', '武汉大学', '华中科技大学', '中山大学', '四川大学', '西安交通大学', '同济大学', '北京师范大学'];
const masterSchools = ['清华大学', '北京大学', '复旦大学', '上海交通大学', '浙江大学', '中国科学院', '中国人民大学', '南京大学', '中国科学技术大学', '武汉大学', '哈佛大学', 'MIT', '斯坦福大学', '牛津大学', '剑桥大学'];
const doctoralSchools = ['清华大学', '北京大学', '复旦大学', '浙江大学', '中国科学院', '上海交通大学', '南京大学', '中国科学技术大学', '哈佛大学', 'MIT', '斯坦福大学', '加州大学伯克利分校', '牛津大学', '剑桥大学', '普林斯顿大学'];

const bachelorMajors = ['数学与应用数学', '物理学', '化学', '生物科学', '计算机科学与技术', '英语', '汉语言文学', '经济学', '金融学', '统计学', '机械工程', '电子信息工程', '材料科学'];
const masterMajors = ['应用数学', '理论物理', '有机化学', '生物化学', '计算机科学', '英语语言文学', '教育学', '金融工程', '统计学', '人工智能', '软件工程', '数据科学'];
const doctoralMajors = ['基础数学', '计算数学', '凝聚态物理', '无机化学', '生物物理学', '计算机科学与技术', '教育经济与管理', '统计学', '机器学习', '自然语言处理'];

const tutoringSubjects = ['Alevel数学', 'Alevel物理', 'Alevel化学', 'Alevel生物', 'Alevel经济', 'Alevel计算机', 'IB数学', 'IB物理', 'IB化学', 'IB生物', 'IB英语', 'IB经济学', 'IB计算机科学', 'AP微积分', 'AP物理', 'AP化学', 'AP统计学', 'AP计算机科学', 'SAT数学', 'SAT阅读', 'IGCSE数学', 'IGCSE物理', 'IGCSE化学', '微积分', '线性代数', '概率论', '大学物理', '普通化学', '生物学', '雅思', '托福', 'GRE', 'GMAT', 'SAT', 'ACT', '高考数学', '高考物理', '高考化学', '中考数学', '中考物理'];

const tutoringLanguages = ['Python', 'Java', 'C++', 'JavaScript', 'MATLAB', 'R语言', 'SPSS', 'Stata', 'Sas', 'TensorFlow', 'PyTorch', 'Scikit-learn', 'LaTeX', 'Origin', 'Mathematica'];

const tutoringInternational = ['Alevel', 'IB', 'AP', 'IGCSE', 'SAT', 'ACT', 'GRE', 'GMAT', '雅思', '托福'];

const watchNotesOptions = [
    '需要有Alevel数学基础',
    '需要学生有一定英语基础',
    '只收高三及以上学生',
    '需要提前一周预约',
    '周未可安排',
    '擅长教授国际学校学生',
    '需要学生有一定的理科基础',
    '优先考虑申请英美名校的学生',
    '需要家长配合监督',
    '寒暑假可集中上课',
    '不接受临时取消',
    '需要学生有一定自学能力',
    '优先考虑体制内转轨学生',
    '需要学生有明确的学习目标',
    '不收零基础学生',
    '需要有良好的学习习惯',
    '可以线上教学',
    '需要线下授课',
    '只收一对一',
    '可接受小班教学'
];

const tutoringAreasOptions = [
    '数学,物理',
    '英语,文学',
    '化学,生物',
    '数学,计算机',
    '理科综合',
    '文科综合',
    '经济学,金融学',
    '计算机科学',
    '自然科学',
    '数学',
    '英语',
    '物理',
    '化学',
    '生物',
    '经济学'
];

const selfIntroTemplates = [
    '{school}{major}毕业，{years}年教学经验，擅长{subject}教学',
    '毕业于{school}，{major}硕士，有{years}年{subject}教学经验',
    '{school}{major}博士，研究方向为{research}，教学风格{style}',
    '拥有{years}年国际课程教学经验，主讲{subject}',
    '清华毕业，有{years}年Alevel/IB教学经验',
    '{school}优秀毕业生，{years}年教学经验',
    '专业{subject}教师，有{years}年培训经验',
    '擅长{subject}教学，帮助多名学生考入名校',
    '国际课程专业教师，{years}年经验',
    '毕业于{school}，主攻{subject}方向'
];

const schools = { bachelor: bachelorSchools, master: masterSchools, doctoral: doctoralSchools };
const majors = { bachelor: bachelorMajors, master: masterMajors, doctoral: doctoralMajors };

function randomChoice(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

function randomChoices(arr, min, max) {
    const count = min + Math.floor(Math.random() * (max - min + 1));
    const shuffled = [...arr].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
}

function generateName() {
    return randomChoice(surnames) + randomChoice(givenNames);
}

function generateEducationInfo() {
    const levels = [];
    const maxLevel = Math.floor(Math.random() * 4) + 1;
    
    if (maxLevel >= 1) {
        levels.push({
            level: '本科',
            school: randomChoice(bachelorSchools),
            major: randomChoice(bachelorMajors)
        });
    }
    
    if (maxLevel >= 2) {
        levels.push({
            level: '硕士',
            school: randomChoice(masterSchools),
            major: randomChoice(masterMajors)
        });
    }
    
    if (maxLevel >= 3) {
        levels.push({
            level: '博士',
            school: randomChoice(doctoralSchools),
            major: randomChoice(doctoralMajors)
        });
    }
    
    if (maxLevel >= 4 && Math.random() > 0.5) {
        levels.push({
            level: '博士后',
            school: randomChoice(doctoralSchools),
            major: randomChoice(doctoralMajors)
        });
    }
    
    return levels;
}

function generateTeacher() {
    const educationInfo = generateEducationInfo();
    const hasEducation = educationInfo.length > 0;
    const highestEdu = hasEducation ? educationInfo[educationInfo.length - 1] : null;
    
    const subjects = randomChoices(tutoringSubjects, 2, 5).join(',');
    const languages = randomChoices(tutoringLanguages, 0, 4).join(',');
    const internationals = randomChoices(tutoringInternational, 1, 4).join(',');
    
    const school = highestEdu ? highestEdu.school : randomChoice(bachelorSchools);
    const major = highestEdu ? highestEdu.major : randomChoice(bachelorMajors);
    const years = Math.floor(Math.random() * 15) + 1;
    
    const style = randomChoice(['严谨型', '活泼型', '启发型', '耐心型', '严格型']);
    const subject = subjects.split(',')[0];
    const research = randomChoice(['机器学习', '数据挖掘', '计算数学', '理论物理', '生物化学']);
    
    let selfIntro = randomChoice(selfIntroTemplates);
    selfIntro = selfIntro.replace('{school}', school);
    selfIntro = selfIntro.replace('{major}', major);
    selfIntro = selfIntro.replace('{years}', years.toString());
    selfIntro = selfIntro.replace('{subject}', subject);
    selfIntro = selfIntro.replace('{research}', research);
    selfIntro = selfIntro.replace('{style}', style);
    
    return {
        name: generateName(),
        status: randomChoice(statuses),
        watchNotes: Math.random() > 0.3 ? randomChoice(watchNotesOptions) : '',
        tutoringAreas: randomChoice(tutoringAreasOptions),
        selfIntro: selfIntro,
        bachelorSchool: educationInfo.find(e => e.level === '本科')?.school || '',
        bachelorMajor: educationInfo.find(e => e.level === '本科')?.major || '',
        masterSchool: educationInfo.find(e => e.level === '硕士')?.school || '',
        masterMajor: educationInfo.find(e => e.level === '硕士')?.major || '',
        doctoralSchool: educationInfo.find(e => e.level === '博士')?.school || '',
        doctoralMajor: educationInfo.find(e => e.level === '博士')?.major || '',
        postdocSchool: educationInfo.find(e => e.level === '博士后')?.school || '',
        postdocResearch: educationInfo.find(e => e.level === '博士后')?.major || '',
        tutoringSubjects: subjects,
        tutoringLanguages: languages,
        tutoringInternational: internationals
    };
}

function escapeCSVField(value) {
    if (value === undefined || value === null) return '';
    const str = String(value);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
}

function generateCSV(teachers) {
    const headers = [
        '姓名', '状态', '配课必看', '可辅导领域', '自我介绍',
        '本科院校', '本科专业', '硕士院校', '硕士专业',
        '博士院校', '博士专业', '博士后院校', '博士后研究方向',
        '可辅导科目', '可辅导编程语言科研工具', '可辅导国际课程'
    ];
    
    const rows = [headers.join(',')];
    
    teachers.forEach(teacher => {
        const row = [
            escapeCSVField(teacher.name),
            escapeCSVField(teacher.status),
            escapeCSVField(teacher.watchNotes),
            escapeCSVField(teacher.tutoringAreas),
            escapeCSVField(teacher.selfIntro),
            escapeCSVField(teacher.bachelorSchool),
            escapeCSVField(teacher.bachelorMajor),
            escapeCSVField(teacher.masterSchool),
            escapeCSVField(teacher.masterMajor),
            escapeCSVField(teacher.doctoralSchool),
            escapeCSVField(teacher.doctoralMajor),
            escapeCSVField(teacher.postdocSchool),
            escapeCSVField(teacher.postdocResearch),
            escapeCSVField(teacher.tutoringSubjects),
            escapeCSVField(teacher.tutoringLanguages),
            escapeCSVField(teacher.tutoringInternational)
        ];
        rows.push(row.join(','));
    });
    
    return '\ufeff' + rows.join('\n');
}

const teachers = [];
for (let i = 0; i < 200; i++) {
    teachers.push(generateTeacher());
}

const csvContent = generateCSV(teachers);
const outputPath = path.join(__dirname, '..', 'test_teachers.csv');

fs.writeFileSync(outputPath, csvContent, 'utf-8');

console.log(`✅ 成功生成 200 位教师数据`);
console.log(`📁 文件位置: ${outputPath}`);
console.log(`\n📊 数据统计:`);

const statusCount = { '已定薪': 0, '已上课': 0, '定薪中': 0, '不合作': 0 };
teachers.forEach(t => {
    if (t.status in statusCount) statusCount[t.status]++;
});

console.log(`   已定薪: ${statusCount['已定薪']} 位`);
console.log(`   已上课: ${statusCount['已上课']} 位`);
console.log(`   定薪中: ${statusCount['定薪中']} 位`);
console.log(`   不合作: ${statusCount['不合作']} 位`);

console.log(`\n💡 使用方法:`);
console.log(`   1. 使用 npm run cli -- import ${outputPath} 导入`);
console.log(`   2. 或在桌面应用的数据管理页面导入 CSV 文件`);
