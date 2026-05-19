const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const https = require('https');
const EmbeddingService = require('./embedding-service');

try {
  require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
  console.log('环境变量加载成功');
  console.log('LLM Provider:', process.env.LLM_PROVIDER);
  console.log('LLM Model:', process.env.LLM_MODEL);
} catch (err) {
  console.error('环境变量加载失败:', err);
}

let mainWindow;

function getDataPath() {
  const dataDir = path.join(app.getPath('userData'), 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  return path.join(dataDir, 'teachers.json');
}

function loadTeachers() {
  try {
    const dataPath = getDataPath();
    if (fs.existsSync(dataPath)) {
      const data = fs.readFileSync(dataPath, 'utf-8');
      const teachers = JSON.parse(data);
      console.log('已加载 ' + teachers.length + ' 位教师数据');
      return teachers;
    }
  } catch (error) {
    console.error('加载教师数据失败:', error);
  }
  return null;
}

function saveTeachers(teachers) {
  try {
    const dataPath = getDataPath();
    fs.writeFileSync(dataPath, JSON.stringify(teachers, null, 2), 'utf-8');
    console.log('已保存 ' + teachers.length + ' 位教师数据');
    return true;
  } catch (error) {
    console.error('保存教师数据失败:', error);
    return false;
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: false,
    },
  });

  mainWindow.loadFile(path.join(__dirname, 'index.html'));

  mainWindow.webContents.openDevTools();

  mainWindow.on('closed', function () {
    mainWindow = null;
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', function () {
  if (mainWindow === null) {
    createWindow();
  }
});

ipcMain.handle('get-config', async () => {
  return {
    llm: {
      provider: process.env.LLM_PROVIDER || 'openai',
      model: process.env.LLM_MODEL || 'gpt-3.5-turbo',
    },
    app: {
      name: process.env.APP_NAME || 'AI教师推荐系统',
    },
  };
});

ipcMain.handle('get-teachers', async () => {
  return loadTeachers() || [];
});

ipcMain.handle('save-teachers', async (event, teachers) => {
  return saveTeachers(teachers);
});

ipcMain.handle('test-api', async (event) => {
  return new Promise((resolve) => {
    const provider = process.env.LLM_PROVIDER || 'deepseek';
    const apiKey = process.env.LLM_API_KEY;
    const model = process.env.LLM_MODEL || 'deepseek-v4-flash';
    
    console.log('测试API配置:', { provider, model, hasApiKey: !!apiKey });
    
    if (!apiKey) {
      resolve({ success: false, error: 'API Key 未配置，请在 .env 文件中设置 LLM_API_KEY' });
      return;
    }

    const startTime = Date.now();
    const testPrompt = '请回复连接测试成功，只需要回复这四个字';
    
    let options, data;
    
    if (provider === 'deepseek') {
      options = {
        hostname: 'api.deepseek.com',
        path: '/v1/chat/completions',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + apiKey,
        },
      };
      data = JSON.stringify({
        model: model,
        messages: [{ role: 'user', content: testPrompt }],
        max_tokens: 50,
        temperature: 0.1
      });
    } else if (provider === 'aliyun') {
      options = {
        hostname: 'dashscope.aliyuncs.com',
        path: '/api/text-generation/v1/generation',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + apiKey,
        },
      };
      data = JSON.stringify({
        model: model || 'qwen-plus',
        input: { prompt: testPrompt },
        parameters: { max_new_tokens: 50, temperature: 0.1 }
      });
    } else if (provider === 'tencent') {
      options = {
        hostname: 'api.tencentai.com',
        path: '/v1/chat/completions',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + apiKey,
        },
      };
      data = JSON.stringify({
        Model: model || 'gpt-3.5-turbo',
        Prompt: testPrompt,
        Temperature: 0.1,
        MaxTokens: 50
      });
    } else {
      options = {
        hostname: 'api.openai.com',
        path: '/v1/chat/completions',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + apiKey,
        },
      };
      data = JSON.stringify({
        model: model || 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: testPrompt }],
        max_tokens: 50,
        temperature: 0.1
      });
    }

    options.headers['Content-Length'] = Buffer.byteLength(data);

    const req = https.request(options, (res) => {
      let response = '';
      res.on('data', (chunk) => { response += chunk; });
      res.on('end', () => {
        const latency = Date.now() - startTime;
        try {
          const result = JSON.parse(response);
          
          let content = null;
          if (result.output?.text) {
            content = result.output.text.trim();
          } else if (result.choices?.[0]?.message?.content) {
            content = result.choices[0].message.content.trim();
          } else if (result.Choices?.[0]?.Content) {
            content = result.Choices[0].Content.trim();
          }
          
          if (content) {
            resolve({ success: true, response: content, latency, provider, model });
          } else {
            resolve({ success: false, error: '响应格式错误: ' + response.substring(0, 200), latency });
          }
        } catch (error) {
          resolve({ success: false, error: '解析响应失败: ' + response.substring(0, 200), latency });
        }
      });
    });

    req.on('error', (error) => {
      resolve({ success: false, error: '网络错误: ' + error.message });
    });
    
    req.write(data);
    req.end();
  });
});

ipcMain.handle('get-recommendation', async (event, requirement, teacherData, useEmbeddingFromFrontend) => {
  return new Promise(async (resolve) => {
    const provider = process.env.LLM_PROVIDER || 'deepseek';
    const apiKey = process.env.LLM_API_KEY;
    const model = process.env.LLM_MODEL || 'deepseek-v4-flash';
    let useEmbedding = process.env.USE_EMBEDDING === 'true';
    
    if (typeof useEmbeddingFromFrontend === 'boolean') {
      useEmbedding = useEmbeddingFromFrontend;
    }
    
    if (!apiKey) {
      resolve({ success: false, error: 'API Key 未配置，请在 .env 文件中设置 LLM_API_KEY' });
      return;
    }

    const startTime = Date.now();
    
    let finalTeacherData = teacherData;
    
    if (useEmbedding) {
      try {
        console.log('正在使用 Embedding 向量检索...');
        const embeddingService = new EmbeddingService(provider, apiKey);
        
        const retrievedTeachers = await embeddingService.searchTeachers(requirement, teacherData, 10);
        
        console.log('向量检索完成，找到 ' + retrievedTeachers.length + ' 位匹配教师');
        retrievedTeachers.forEach((t, i) => {
          console.log('  ' + (i + 1) + '. ' + t.name + ' - 相似度: ' + (t.similarity * 100).toFixed(2) + '%');
        });
        
        finalTeacherData = retrievedTeachers;
      } catch (error) {
        console.error('Embedding 检索失败，使用完整教师列表:', error.message);
      }
    }

    const teachersJson = JSON.stringify(finalTeacherData);

    const prompt = '你是一位专业的教师推荐顾问。请根据用户的需求，从以下教师列表中推荐最合适的老师。\n用户需求：' + requirement + '\n\n教师列表：' + teachersJson + '\n\n评分标准：\n- 50%：可辅导科目匹配\n- 30%：是否熟悉国际课程（如A-Level、IB等）\n- 20%：学历背景\n请按以下JSON格式返回结果：{\n  "recommendations": [\n    {\n      "teacherId": 教师ID,\n      "matchScore": 匹配分数（0-1之间，保留两位小数）,\n      "matchReason": "匹配原因，用一句话说明为什么这个老师适合"\n    }\n  ]\n}\n\n请只返回JSON，不要包含其他解释。';

    let options, data;
    
    if (provider === 'deepseek') {
      options = {
        hostname: 'api.deepseek.com',
        path: '/v1/chat/completions',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + apiKey,
        },
      };
      data = JSON.stringify({
        model: model,
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 4000,
        temperature: 0.7
      });
    } else if (provider === 'aliyun') {
      options = {
        hostname: 'dashscope.aliyuncs.com',
        path: '/api/text-generation/v1/generation',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + apiKey,
        },
      };
      data = JSON.stringify({
        model: model || 'qwen-plus',
        input: { prompt: prompt },
        parameters: { max_new_tokens: 4000, temperature: 0.7 }
      });
    } else if (provider === 'tencent') {
      options = {
        hostname: 'api.tencentai.com',
        path: '/v1/chat/completions',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + apiKey,
        },
      };
      data = JSON.stringify({
        Model: model || 'gpt-3.5-turbo',
        Prompt: prompt,
        Temperature: 0.7,
        MaxTokens: 4000
      });
    } else {
      options = {
        hostname: 'api.openai.com',
        path: '/v1/chat/completions',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + apiKey,
        },
      };
      data = JSON.stringify({
        model: model || 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 4000,
        temperature: 0.7
      });
    }

    options.headers['Content-Length'] = Buffer.byteLength(data);

    let retryCount = 0;
    const maxRetries = 3;

    function makeRequest() {
      const req = https.request(options, (res) => {
        let response = '';
        res.on('data', (chunk) => { 
          response += chunk; 
        });
        res.on('end', () => {
          const latency = Date.now() - startTime;
          console.log('请求' + (retryCount + 1) + ' - 响应长度:', response.length, '状态码:', res.statusCode);
          
          try {
            if (response.length === 0) {
              throw new Error('空响应');
            }
            
            const result = JSON.parse(response);
            console.log('解析API响应成功');
            
            let content = null;
            
            if (result.output?.text) {
              content = result.output.text.trim();
              console.log('使用 output.text 字段');
            } else if (result.choices?.[0]?.message?.content) {
              content = result.choices[0].message.content.trim();
              console.log('使用 choices[0].message.content 字段');
            } else if (result.choices?.[0]?.message?.reasoning_content) {
              content = result.choices[0].message.reasoning_content.trim();
              console.log('使用 reasoning_content 字段（推理模式）');
            } else if (result.Choices?.[0]?.Content) {
              content = result.Choices[0].Content.trim();
              console.log('使用 Choices[0].Content 字段');
            }
            
            if (!content || content.length < 50) {
              console.log('Content为空或太短', content ? content.length : 0);
              throw new Error('响应内容不完整或为空');
            }
            
            console.log('提取的内容长度:', content.length);
            
            let recommendations = [];
            try {
              let jsonToParse = content;
              
              let parsed = null;
              try {
                parsed = JSON.parse(jsonToParse);
              } catch (e) {
                const firstBrace = jsonToParse.indexOf('{');
                const lastBrace = jsonToParse.lastIndexOf('}');
                if (firstBrace >= 0 && lastBrace > firstBrace) {
                  jsonToParse = jsonToParse.substring(firstBrace, lastBrace + 1);
                  parsed = JSON.parse(jsonToParse);
                }
              }
              
              if (parsed && parsed.recommendations) {
                recommendations = parsed.recommendations;
              }
            } catch (e) {
              console.log('解析推荐结果失败:', e.message);
            }
            
            resolve({ success: true, recommendations, rawResponse: content, latency });
            
          } catch (error) {
            console.error('请求' + (retryCount + 1) + ' 失败:', error.message);
            
            if (retryCount < maxRetries) {
              retryCount++;
              console.log('开始第 ' + (retryCount + 1) + ' 次重试...');
              setTimeout(makeRequest, 1000 * retryCount);
            } else {
              resolve({ 
                success: false, 
                error: 'API请求失败（已重试' + maxRetries + '次）: ' + error.message,
                latency 
              });
            }
          }
        });
      });

      req.on('error', (error) => {
        console.error('请求错误:', error.message);
        
        if (retryCount < maxRetries) {
          retryCount++;
          console.log('网络错误，开始第 ' + (retryCount + 1) + ' 次重试...');
          setTimeout(makeRequest, 1000 * retryCount);
        } else {
          resolve({ success: false, error: '网络错误（已重试' + maxRetries + '次）: ' + error.message });
        }
      });
      
      req.write(data);
      req.end();
    }

    makeRequest();
  });
});
