const sampleTeachers = [
  {
    id: 1,
    name: '张博士',
    status: '已定薪',
    watchNotes: '需要有微积分基础',
    tutoringAreas: '数学,物理',
    selfIntro: '清华大学数学系博士毕业，8年国际课程教学经验',
    educationInfo: [
      { level: '本科', school: '北京大学', major: '数学与应用数学' },
      { level: '硕士', school: '清华大学', major: '应用数学' },
      { level: '博士', school: '清华大学', major: '数学' }
    ],
    tutoringSubjects: 'Alevel数学,Alevel物理,IB数学,微积分,线性代数',
    tutoringLanguages: 'Python,Matlab,Mathematica',
    tutoringInternational: 'Alevel,IB,AP'
  },
  {
    id: 2,
    name: '李老师',
    status: '已上课',
    watchNotes: '擅长IB英语',
    tutoringAreas: '英语,文学',
    selfIntro: '牛津大学英语文学硕士，5年英语教学经验',
    educationInfo: [
      { level: '本科', school: '复旦大学', major: '英语' },
      { level: '硕士', school: '牛津大学', major: '英语文学' }
    ],
    tutoringSubjects: 'IB英语,雅思,托福,学术写作',
    tutoringLanguages: '',
    tutoringInternational: 'IB,IGCSE'
  },
  {
    id: 3,
    name: '王教授',
    status: '定薪中',
    watchNotes: '需要提前一周预约',
    tutoringAreas: '化学,生物',
    selfIntro: 'MIT化学博士，研究方向为生物化学',
    educationInfo: [
      { level: '本科', school: '中国科学技术大学', major: '化学' },
      { level: '硕士', school: '清华大学', major: '化学' },
      { level: '博士', school: '麻省理工学院', major: '化学' }
    ],
    tutoringSubjects: 'AP化学,IB化学,Alevel化学,生物化学',
    tutoringLanguages: 'Python,R',
    tutoringInternational: 'AP,IB,Alevel'
  },
  {
    id: 4,
    name: '陈老师',
    status: '已定薪',
    watchNotes: '时间灵活',
    tutoringAreas: '计算机科学',
    selfIntro: '斯坦福大学计算机硕士，擅长编程教学',
    educationInfo: [
      { level: '本科', school: '上海交通大学', major: '计算机科学' },
      { level: '硕士', school: '斯坦福大学', major: '计算机科学' }
    ],
    tutoringSubjects: 'AP计算机,IB计算机科学,Alevel计算机',
    tutoringLanguages: 'Python,Java,C++,JavaScript',
    tutoringInternational: 'AP,IB,Alevel'
  }
];

let teachers = [...sampleTeachers];
let currentConfig = {
  llm: { provider: 'openai', apiKey: '', model: 'gpt-3.5-turbo' },
  recommend: { topN: 10, minScore: 0 }
};
let currentFilter = 'all';

document.addEventListener('DOMContentLoaded', () => {
  console.log('========== 应用初始化开始 ==========');
  console.log('1. DOM 加载完成');
  console.log('2. window.electronAPI:', window.electronAPI);
  
  try {
    console.log('3. 初始化导航...');
    initNavigation();
    console.log('✅ 导航初始化完成');
    
    console.log('4. 初始化事件监听器...');
    initEventListeners();
    console.log('✅ 事件监听器初始化完成');
    
    console.log('5. 加载数据...');
    loadData();
    console.log('✅ 数据加载完成');
    
    console.log('6. 加载配置...');
    loadConfig();
    console.log('✅ 配置加载完成');
    
    console.log('7. 初始化Embedding开关...');
    initEmbeddingToggle();
    console.log('✅ Embedding开关初始化完成');
  } catch (e) {
    console.error('❌ 初始化失败:', e);
    console.error('错误堆栈:', e.stack);
  }
  
  if (!window.electronAPI) {
    setTimeout(() => {
      showToast('⚠️ 请通过 Electron 启动应用，不要直接在浏览器中打开 index.html！');
      
      const warningDiv = document.createElement('div');
      warningDiv.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        background: #ff6b6b;
        color: white;
        padding: 15px;
        text-align: center;
        z-index: 10000;
        font-size: 16px;
      `;
      warningDiv.innerHTML = '⚠️ 启动方式错误！请使用 "npm start" 启动 Electron 应用，不要直接在浏览器中打开 index.html';
      document.body.insertBefore(warningDiv, document.body.firstChild);
    }, 100);
  }
  
  console.log('========== 应用初始化完成 ==========');
});

function initEmbeddingToggle() {
  const toggle = document.getElementById('embeddingToggle');
  if (toggle) {
    toggle.addEventListener('change', (e) => {
      localStorage.setItem('embeddingEnabled', e.target.checked);
      showToast(e.target.checked ? '已启用 Embedding 向量检索' : '已关闭 Embedding 向量检索');
    });
    
    const saved = localStorage.getItem('embeddingEnabled');
    if (saved !== null) {
      toggle.checked = saved === 'true';
    }
  }
}

async function loadConfig() {
  try {
    if (window.electronAPI) {
      const config = await window.electronAPI.getConfig();
      if (config.llm) {
        document.getElementById('configProviderDisplay').textContent = config.llm.provider || 'DeepSeek';
        document.getElementById('configModelDisplay').textContent = config.llm.model || 'deepseek-v4-flash';
        
        const statusEl = document.getElementById('llmStatus');
        statusEl.className = 'status-indicator online';
        statusEl.innerHTML = '<div class="status-dot"></div><span>已配置</span>';
      }
    }
  } catch (error) {
    console.error('加载配置失败:', error);
  }
}

function initNavigation() {
  const navItems = document.querySelectorAll('.nav-item');
  navItems.forEach(item => {
    item.addEventListener('click', () => {
      const pageId = item.dataset.page;
      navItems.forEach(nav => nav.classList.remove('active'));
      item.classList.add('active');
      document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
      document.getElementById(`page-${pageId}`).classList.add('active');
    });
  });
}

function initEventListeners() {
  document.getElementById('recommendBtn')?.addEventListener('click', handleRecommend);
  document.getElementById('testApiBtn')?.addEventListener('click', handleTestApi);
  document.getElementById('searchBtn')?.addEventListener('click', handleSearch);
  document.getElementById('searchInput')?.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSearch();
  });
  
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter || 'all';
      renderTeacherList();
    });
  });
  
  document.getElementById('importBtn')?.addEventListener('click', () => {
    document.getElementById('fileInput')?.click();
  });
  
  document.getElementById('fileInput')?.addEventListener('change', handleFileSelect);
  document.getElementById('exportBtn')?.addEventListener('click', handleExport);
  document.getElementById('templateBtn')?.addEventListener('click', handleDownloadTemplate);
}

async function loadData() {
  if (window.electronAPI && window.electronAPI.getTeachers) {
    try {
      const savedTeachers = await window.electronAPI.getTeachers();
      if (savedTeachers && savedTeachers.length > 0) {
        teachers = savedTeachers;
        console.log('从本地加载了', teachers.length, '位教师');
      }
    } catch (error) {
      console.error('加载教师数据失败:', error);
    }
  }
  renderTeacherList();
  updateStats();
}

function saveData() {
  if (window.electronAPI && window.electronAPI.saveTeachers) {
    window.electronAPI.saveTeachers(teachers).then(result => {
      if (result) {
        console.log('教师数据已保存');
      }
    }).catch(error => {
      console.error('保存教师数据失败:', error);
    });
  }
}

async function handleRecommend() {
  const input = document.getElementById('requirementInput').value.trim();
  if (!input) {
    alert('请先描述您的需求');
    return;
  }

  const btn = document.getElementById('recommendBtn');
  btn.disabled = true;
  btn.textContent = 'AI 分析中...';

  try {
    const teacherData = teachers.map(t => ({
      id: t.id,
      name: t.name,
      status: t.status,
      watchNotes: t.watchNotes,
      tutoringAreas: t.tutoringAreas,
      selfIntro: t.selfIntro,
      tutoringSubjects: t.tutoringSubjects,
      tutoringLanguages: t.tutoringLanguages,
      tutoringInternational: t.tutoringInternational,
      educationInfo: t.educationInfo
    }));

    const useEmbeddingToggle = document.getElementById('embeddingToggle');
    const useEmbedding = useEmbeddingToggle ? useEmbeddingToggle.checked : true;

    const result = await window.electronAPI.getRecommendation(input, teacherData, useEmbedding);

    if (!result.success) {
      alert('推荐失败: ' + result.error);
      return;
    }

    const recommendations = result.recommendations || [];
    
    const results = recommendations.map(rec => {
      const teacher = teachers.find(t => t.id === rec.teacherId);
      if (!teacher) return null;
      
      return {
        teacher,
        matchScore: rec.matchScore || 0.5,
        matchReason: rec.matchReason || '综合条件匹配',
        rank: rec.rank || 1
      };
    }).filter(Boolean);

    if (results.length === 0) {
      alert('未能找到合适的老师，请尝试更明确的需求描述。');
    } else {
      renderRecommendResults(results);
    }
  } catch (error) {
    console.error('推荐过程出错:', error);
    alert('推荐出错: ' + error.message);
  } finally {
    btn.disabled = false;
    btn.textContent = '推荐教师';
  }
}

function renderRecommendResults(results) {
  const container = document.getElementById('recommendResults');
  if (!container) return;
  
  if (results.length === 0) {
    container.innerHTML = '<p style="color: #999; text-align: center; padding: 40px;">未找到匹配的教师</p>';
    return;
  }
  
  container.innerHTML = results.map(result => createTeacherCard(result.teacher, result.matchScore, result.matchReason)).join('');
}

function renderTeacherList() {
  const container = document.getElementById('teacherList');
  if (!container) return;
  
  let filtered = teachers;
  if (currentFilter !== 'all') {
    filtered = teachers.filter(t => t.status === currentFilter);
  }
  
  if (filtered.length === 0) {
    container.innerHTML = '<p style="color: #999; text-align: center; padding: 40px;">暂无教师数据</p>';
    return;
  }
  
  container.innerHTML = filtered.map(teacher => createTeacherCard(teacher)).join('');
}

function createTeacherCard(teacher, matchScore = null, matchReason = null) {
  const highestEdu = teacher.educationInfo.length > 0 ? teacher.educationInfo[teacher.educationInfo.length - 1] : null;
  
  const subjects = teacher.tutoringSubjects ? teacher.tutoringSubjects.split(',').map(s => s.trim()) : [];
  const languages = teacher.tutoringLanguages ? teacher.tutoringLanguages.split(',').map(s => s.trim()).filter(s => s) : [];
  const internationals = teacher.tutoringInternational ? teacher.tutoringInternational.split(',').map(s => s.trim()) : [];
  
  let matchHtml = '';
  if (matchScore !== null) {
    matchHtml = `
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;">
        <div class="teacher-info">
          <div class="teacher-name">${teacher.name}</div>
          <span class="teacher-status status-${teacher.status}">${teacher.status}</span>
        </div>
        <div style="text-align: right;">
          <div style="font-size: 1.5rem; font-weight: bold; color: #667eea;">${Math.round(matchScore * 100)}%</div>
          <div style="font-size: 0.8rem; color: #888;">匹配度</div>
        </div>
      </div>
    `;
  } else {
    matchHtml = `
      <div class="teacher-header">
        <div class="teacher-info">
          <div class="teacher-name">${teacher.name}</div>
          <span class="teacher-status status-${teacher.status}">${teacher.status}</span>
        </div>
      </div>
    `;
  }
  
  let reasonHtml = '';
  if (matchReason) {
    reasonHtml = `
      <div class="teacher-section">
        <div class="teacher-section-title">💡 推荐理由</div>
        <div class="teacher-section-content">${matchReason}</div>
      </div>
    `;
  }
  
  return `
    <div class="teacher-card">
      ${matchHtml}
      
      ${subjects.length > 0 ? `
        <div class="teacher-tags">
          ${subjects.map(s => `<span class="tag">${s}</span>`).join('')}
        </div>
      ` : ''}
      
      ${internationals.length > 0 || languages.length > 0 ? `
        <div class="teacher-section">
          <div class="teacher-section-title">📚 其他能力</div>
          <div class="teacher-section-content">
            ${internationals.length > 0 ? `<div>🌍 国际课程: ${internationals.join(', ')}</div>` : ''}
            ${languages.length > 0 ? `<div>💻 编程/工具: ${languages.join(', ')}</div>` : ''}
          </div>
        </div>
      ` : ''}
      
      ${highestEdu ? `
        <div class="teacher-section">
          <div class="teacher-section-title">🎓 最高学历</div>
          <div class="teacher-section-content">${highestEdu.level}: ${highestEdu.school}</div>
        </div>
      ` : ''}
      
      ${teacher.selfIntro ? `
        <div class="teacher-section">
          <div class="teacher-section-title">👤 自我介绍</div>
          <div class="teacher-section-content">${teacher.selfIntro}</div>
        </div>
      ` : ''}
      
      ${teacher.watchNotes ? `
        <div class="teacher-section">
          <div class="teacher-section-title">⚠️ 配课必看</div>
          <div class="teacher-section-content">${teacher.watchNotes}</div>
        </div>
      ` : ''}
      
      ${reasonHtml}
    </div>
  `;
}

function handleSearch() {
  const keyword = document.getElementById('searchInput').value.trim().toLowerCase();
  if (!keyword) {
    renderTeacherList();
    return;
  }
  
  const results = teachers.filter(t => {
    return t.name.toLowerCase().includes(keyword) ||
      (t.tutoringSubjects && t.tutoringSubjects.toLowerCase().includes(keyword)) ||
      (t.tutoringInternational && t.tutoringInternational.toLowerCase().includes(keyword)) ||
      (t.tutoringLanguages && t.tutoringLanguages.toLowerCase().includes(keyword)) ||
      (t.selfIntro && t.selfIntro.toLowerCase().includes(keyword));
  });
  
  const container = document.getElementById('teacherList');
  if (!container) return;
  
  if (results.length === 0) {
    container.innerHTML = '<p style="color: #999; text-align: center; padding: 40px;">未找到匹配的教师</p>';
    return;
  }
  
  container.innerHTML = results.map(teacher => createTeacherCard(teacher)).join('');
}

function updateStats() {
  const total = teachers.length;
  const stats = { '已定薪': 0, '已上课': 0, '定薪中': 0, '不合作': 0 };
  
  teachers.forEach(t => {
    if (t.status in stats) stats[t.status]++;
  });
  
  document.getElementById('stat-total').textContent = total;
  document.getElementById('stat-已定薪').textContent = stats['已定薪'];
  document.getElementById('stat-已上课').textContent = stats['已上课'];
  document.getElementById('stat-定薪中').textContent = stats['定薪中'];
  
  const detailHtml = `
    <div class="detail-grid">
      <div class="detail-item">
        <div class="detail-label">教师总数</div>
        <div class="detail-value">${total} 位</div>
      </div>
      <div class="detail-item">
        <div class="detail-label">可辅导科目数</div>
        <div class="detail-value">${new Set(teachers.flatMap(t => t.tutoringSubjects?.split(',') || [])).size} 个</div>
      </div>
      <div class="detail-item">
        <div class="detail-label">国际课程覆盖</div>
        <div class="detail-value">${new Set(teachers.flatMap(t => t.tutoringInternational?.split(',') || [])).size} 种</div>
      </div>
      <div class="detail-item">
        <div class="detail-label">编程工具覆盖</div>
        <div class="detail-value">${new Set(teachers.flatMap(t => t.tutoringLanguages?.split(',') || [])).size} 种</div>
      </div>
    </div>
  `;
  document.getElementById('statsDetail').innerHTML = detailHtml;
}

function handleFileSelect(event) {
  const file = event.target.files[0];
  if (!file) return;
  
  const reader = new FileReader();
  reader.onload = (e) => {
    const content = e.target.result;
    importCSV(content);
  };
  reader.readAsText(file, 'UTF-8');
}

function importCSV(content) {
  try {
    const lines = content.split(/\r?\n/).filter(line => line.trim());
    if (lines.length < 2) {
      showToast('CSV文件格式错误，至少需要标题行和一行数据');
      return;
    }
    
    const headers = parseCSVLine(lines[0]);
    const headerMap = createHeaderMap(headers);
    
    let successCount = 0;
    let errorMessages = [];
    
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      
      try {
        const values = parseCSVLine(line);
        const row = mapRowToObject(headers, values);
        
        if (!row['姓名']) {
          errorMessages.push('第 ' + (i + 1) + ' 行: 姓名不能为空');
          continue;
        }
        
        const teacher = {
          id: teachers.length + successCount + 1,
          name: row['姓名'] || '',
          status: parseStatus(row['状态']),
          watchNotes: row['配课必看'] || '',
          tutoringAreas: row['可辅导领域'] || '',
          selfIntro: row['自我介绍'] || '',
          educationInfo: buildEducationInfo(row),
          tutoringSubjects: row['可辅导科目'] || '',
          tutoringLanguages: row['可辅导编程语言科研工具'] || '',
          tutoringInternational: row['可辅导国际课程'] || ''
        };
        
        teachers.push(teacher);
        successCount++;
      } catch (error) {
        errorMessages.push('第 ' + (i + 1) + ' 行: ' + error.message);
      }
    }
    
    saveData();
    renderTeacherList();
    updateStats();
    
    let message = '成功导入 ' + successCount + ' 位教师';
    if (errorMessages.length > 0) {
      message += '，失败 ' + errorMessages.length + ' 条';
      console.log('导入错误:', errorMessages);
    }
    showToast(message);
    
  } catch (error) {
    showToast('CSV解析失败: ' + error.message);
  }
}

function parseCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

function createHeaderMap(headers) {
  const map = {};
  headers.forEach((header, index) => {
    map[header] = index;
  });
  return map;
}

function mapRowToObject(headers, values) {
  const obj = {};
  headers.forEach((header, index) => {
    obj[header] = values[index] || '';
  });
  return obj;
}

function buildEducationInfo(row) {
  const info = [];
  if (row['本科院校']) {
    info.push({ level: '本科', school: row['本科院校'], major: row['本科专业'] || '' });
  }
  if (row['硕士院校']) {
    info.push({ level: '硕士', school: row['硕士院校'], major: row['硕士专业'] || '' });
  }
  if (row['博士院校']) {
    info.push({ level: '博士', school: row['博士院校'], major: row['博士专业'] || '' });
  }
  if (row['博士后院校']) {
    info.push({ level: '博士后', school: row['博士后院校'], major: row['博士后研究方向'] || '' });
  }
  return info;
}

function parseStatus(value) {
  if (!value) return '定薪中';
  const map = {
    '定薪中': '定薪中',
    '已定薪': '已定薪',
    '已上课': '已上课',
    '不合作': '不合作'
  };
  return map[value] || '定薪中';
}

function handleExport() {
  if (teachers.length === 0) {
    showToast('暂无数据可导出');
    return;
  }
  
  const headers = ['ID', '姓名', '状态', '配课必看', '可辅导领域', '自我介绍', '本科院校', '本科专业', '硕士院校', '硕士专业', '博士院校', '博士专业', '博士后院校', '博士后研究方向', '可辅导科目', '可辅导编程语言科研工具', '可辅导国际课程'];
  
  const rows = [headers.join(',')];
  
  teachers.forEach(t => {
    const bachelor = t.educationInfo.find(e => e.level === '本科');
    const master = t.educationInfo.find(e => e.level === '硕士');
    const doctoral = t.educationInfo.find(e => e.level === '博士');
    const postdoc = t.educationInfo.find(e => e.level === '博士后');
    
    const row = [
      t.id,
      escapeCSV(t.name),
      escapeCSV(t.status),
      escapeCSV(t.watchNotes),
      escapeCSV(t.tutoringAreas),
      escapeCSV(t.selfIntro),
      escapeCSV(bachelor?.school || ''),
      escapeCSV(bachelor?.major || ''),
      escapeCSV(master?.school || ''),
      escapeCSV(master?.major || ''),
      escapeCSV(doctoral?.school || ''),
      escapeCSV(doctoral?.major || ''),
      escapeCSV(postdoc?.school || ''),
      escapeCSV(postdoc?.major || ''),
      escapeCSV(t.tutoringSubjects),
      escapeCSV(t.tutoringLanguages),
      escapeCSV(t.tutoringInternational)
    ];
    
    rows.push(row.join(','));
  });
  
  const csvContent = '\ufeff' + rows.join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', 'teachers_' + new Date().toISOString().split('T')[0] + '.csv');
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  showToast('成功导出 ' + teachers.length + ' 位教师');
}

function escapeCSV(value) {
  if (value === undefined || value === null) return '';
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return '"' + str.replace(/"/g, '""') + '"';
  }
  return str;
}

function handleDownloadTemplate() {
  const headers = ['姓名', '状态', '配课必看', '可辅导领域', '自我介绍', '本科院校', '本科专业', '硕士院校', '硕士专业', '博士院校', '博士专业', '博士后院校', '博士后研究方向', '可辅导科目', '可辅导编程语言科研工具', '可辅导国际课程'];
  
  const exampleRow = ['张老师', '已定薪', '需要有Alevel数学基础', '数学,物理', '清华大学数学系博士毕业', '北京大学', '数学与应用数学', '清华大学', '应用数学', '清华大学', '数学', '', '', 'Alevel数学,IB数学,微积分', 'Python,Matlab', 'Alevel,IB,AP'];
  
  const rows = [headers.join(','), exampleRow.map(v => escapeCSV(v)).join(',')];
  
  const csvContent = '\ufeff' + rows.join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', 'teacher_template.csv');
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  showToast('模板下载成功！');
}

async function handleTestApi() {
  const resultDiv = document.getElementById('testApiResult');
  const testBtn = document.getElementById('testApiBtn');
  
  if (!window.electronAPI || !window.electronAPI.testApi) {
    resultDiv.style.display = 'block';
    resultDiv.style.background = '#ffebee';
    resultDiv.style.color = '#c62828';
    resultDiv.innerHTML = '<div style="font-weight: bold;">❌ Electron API 未初始化</div><div style="margin-top: 10px;">请确保已重启应用程序</div>';
    console.error('electronAPI 未定义:', window.electronAPI);
    return;
  }
  
  testBtn.disabled = true;
  testBtn.innerHTML = '<span>⏳</span> 测试中...';
  resultDiv.style.display = 'block';
  resultDiv.style.background = '#f5f5f5';
  resultDiv.style.color = '#333';
  resultDiv.innerHTML = '🔄 正在连接 API...';
  
  try {
    const result = await window.electronAPI.testApi();
    
    if (result.success) {
      resultDiv.style.background = '#e8f5e9';
      resultDiv.style.color = '#2e7d32';
      resultDiv.innerHTML = '<div style="font-weight: bold; margin-bottom: 10px;">✅ API 连接成功!</div><div style="margin: 5px 0;">📋 提供商: ' + result.provider + '</div><div style="margin: 5px 0;">🤖 模型: ' + result.model + '</div><div style="margin: 5px 0;">💬 AI 响应: ' + result.response + '</div><div style="margin: 5px 0;">⏱️ 响应延迟: ' + result.latency + 'ms</div>';
    } else {
      resultDiv.style.background = '#ffebee';
      resultDiv.style.color = '#c62828';
      resultDiv.innerHTML = '<div style="font-weight: bold;">❌ API 连接失败</div><div style="margin-top: 10px;">错误信息: ' + result.error + '</div>';
    }
  } catch (error) {
    resultDiv.style.background = '#ffebee';
    resultDiv.style.color = '#c62828';
    resultDiv.innerHTML = '<div style="font-weight: bold;">❌ 测试过程出错</div><div style="margin-top: 10px;">' + error.message + '</div>';
  }
  
  testBtn.disabled = false;
  testBtn.innerHTML = '<span>🔗</span> 测试 API 连接';
}

function showToast(message) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();
  
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);
  
  setTimeout(() => {
    toast.remove();
  }, 3000);
}
