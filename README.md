# AI教师推荐系统 🤖

> 基于人工智能的智能教师匹配系统 - 使用自然语言描述需求，AI自动为您匹配最合适的教师！

## ✨ 功能特点

- 🎯 **智能推荐**：自然语言输入，AI智能分析并推荐最匹配的教师
- 🔍 **向量检索**：采用Embedding语义匹配技术，匹配语义相关但不含精确关键词的教师
- 📊 **数据管理**：支持CSV格式的数据导入导出，方便批量管理教师信息
- 🔗 **多API支持**：支持 DeepSeek、OpenAI、阿里云、腾讯云 等多种LLM API
- 💾 **本地存储**：教师数据本地持久化，保护数据隐私
- 🎨 **美观界面**：现代化的UI设计，操作简单直观
- 🖥️ **跨平台**：基于Electron，支持Windows、macOS、Linux

## 🚀 快速开始

### 环境要求

- Node.js 16+ 
- npm 8+

### 安装步骤

1. **克隆项目**
   ```bash
   git clone https://github.com/your-username/ai-teacher-recommender.git
   cd ai-teacher-recommender
   ```

2. **安装依赖**
   ```bash
   npm install
   ```

3. **配置环境变量**
   
   创建 `.env` 文件（可以复制 `.env.example` 如果存在）：
   ```bash
   # 必需配置
   LLM_PROVIDER=deepseek          # AI服务提供商：deepseek / openai / aliyun / tencent
   LLM_API_KEY=your-api-key-here  # 你的API密钥
   LLM_MODEL=deepseek-v4-flash    # 使用的模型名称
   
   # 可选配置
   USE_EMBEDDING=true             # 是否启用向量检索（true/false）
   APP_NAME=AI教师推荐系统
   ```

4. **启动应用**
   ```bash
   npm start
   ```

## 📖 使用指南

### 导入教师数据

1. 准备CSV格式的教师数据文件
2. 点击「数据管理」→「导入CSV」
3. 或点击「下载模板」获取标准模板

### CSV格式说明

| 字段名 | 必填 | 说明 |
|--------|------|------|
| 姓名 | ✅ | 教师姓名 |
| 状态 | ❌ | 定薪中/已定薪/已上课/不合作 |
| 配课必看 | ❌ | 注意事项 |
| 可辅导领域 | ❌ | 如：数学,物理 |
| 自我介绍 | ❌ | 个人简介 |
| 本科院校 | ❌ | 本科毕业学校 |
| 本科专业 | ❌ | 本科专业 |
| 硕士院校 | ❌ | 硕士毕业学校 |
| 硕士专业 | ❌ | 硕士专业 |
| 博士院校 | ❌ | 博士毕业学校 |
| 博士专业 | ❌ | 博士专业 |
| 可辅导科目 | ❌ | 如：Alevel数学,IB物理 |
| 可辅导编程语言科研工具 | ❌ | 如：Python,Matlab |
| 可辅导国际课程 | ❌ | 如：Alevel,IB,AP |

### 智能推荐

1. 进入「智能推荐」页面
2. 在文本框中描述您的需求，例如：
   - "帮我找一位教Alevel数学的老师"
   - "需要会IB物理，还要有编程经验"
   - "找一位博士学历、有国际课程教学经验的化学老师"
3. 点击「开始推荐」
4. 系统会返回最匹配的教师列表

## 🛠️ 开发指南

### 技术栈

| 技术 | 说明 |
|------|------|
| [Electron](https://www.electronjs.org/) | 跨平台桌面应用框架 |
| [TypeScript](https://www.typescriptlang.org/) | 类型安全的JavaScript |
| [SQL.js](https://sql.js.org/) | 纯JavaScript的SQLite |
| [Jest](https://jestjs.io/) | 单元测试框架 |

### 项目结构

```
ai-teacher-recommender/
├── src/                    # TypeScript源码
│   ├── cli/               # 命令行工具
│   ├── dao/               # 数据访问层
│   ├── models/            # 数据模型
│   ├── services/           # 业务逻辑
│   └── utils/             # 工具函数
├── electron/              # Electron相关
│   ├── main.js           # 主进程
│   ├── preload.js        # 预加载脚本
│   ├── app.js            # 前端逻辑
│   ├── index.html        # 页面
│   └── embedding-service.js # 向量检索
├── tests/                 # 测试文件
├── .env                   # 环境变量（不上传）
└── package.json
```

### 常用命令

```bash
# 开发模式
npm start

# 构建项目
npm run build

# 运行CLI工具
npm run cli

# 运行测试
npm test

# 代码检查
npm run lint
```

## 🔧 API配置

### DeepSeek（推荐）

```env
LLM_PROVIDER=deepseek
LLM_API_KEY=your-deepseek-api-key
LLM_MODEL=deepseek-v4-flash
```

### OpenAI

```env
LLM_PROVIDER=openai
LLM_API_KEY=your-openai-api-key
LLM_MODEL=gpt-3.5-turbo
```

### 阿里云

```env
LLM_PROVIDER=aliyun
LLM_API_KEY=your-aliyun-api-key
LLM_MODEL=qwen-plus
```

### 腾讯云

```env
LLM_PROVIDER=tencent
LLM_API_KEY=your-tencent-api-key
LLM_MODEL=gpt-3.5-turbo
```

## 📝 版本历史

### v1.0.0 (2024-05-19)
- ✨ 完成基础功能开发
- ✨ 实现AI智能推荐
- ✨ 添加向量检索功能
- ✨ 支持CSV数据导入导出
- 🎨 现代化UI界面

## 🤝 贡献指南

欢迎提交Issue和Pull Request！

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建Pull Request

## ⚠️ 注意事项

- **API密钥安全**：请勿将包含真实API密钥的 `.env` 文件提交到仓库
- **数据隐私**：所有教师数据都存储在本地，不会上传到任何服务器
- **网络要求**：使用AI推荐功能需要能够访问相应的API服务

## 📄 开源协议

本项目采用 MIT 开源协议

## 🙏 致谢

- [Electron](https://www.electronjs.org/) - 跨平台桌面应用框架
- [DeepSeek](https://deepseek.com/) - 大语言模型服务
- [OpenAI](https://openai.com/) - AI技术
- 所有开源贡献者

---

如果你觉得这个项目有帮助，请给我们一个 ⭐️！
