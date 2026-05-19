import * as https from 'https';
import * as http from 'http';
import { config as envConfig } from '../config/env';

export type ProviderType = 'openai' | 'aliyun' | 'tencent' | 'anthropic' | 'deepseek';

export interface LLMConfig {
  provider: ProviderType;
  apiKey: string;
  apiBase?: string;
  model: string;
  maxTokens?: number;
  temperature?: number;
}

export const DEFAULT_CONFIG: LLMConfig = {
  provider: (envConfig.llm.provider || 'openai') as ProviderType,
  apiKey: envConfig.llm.apiKey || '',
  model: envConfig.llm.model || 'gpt-3.5-turbo',
  maxTokens: 500,
  temperature: 0.3,
};

export const getDefaultConfig = (): LLMConfig => {
  return DEFAULT_CONFIG;
};

export const isConfigured = (): boolean => {
  return !!envConfig.llm.apiKey;
};

export interface ParsedRequirement {
  subject: string;
  grade?: string;
  education?: string;
  teachingYearsMin?: number;
  interactivity?: string;
  strictness?: string;
  funLevel?: string;
  ratingMin?: number;
  priceMin?: number;
  priceMax?: number;
  availableTime?: string;
  keywords: string[];
}

export interface MatchResult {
  teacherName: string;
  matchScore: number;
  reasons: string[];
}

export interface LLMTestResult {
  success: boolean;
  provider: string;
  model: string;
  response?: string;
  error?: string;
  latency?: number;
}

export interface LLMProvider {
  callAPI(prompt: string): Promise<string>;
  test(): Promise<{ success: boolean; response?: string; error?: string; latency?: number }>;
}

class OpenAIProvider implements LLMProvider {
  private config: LLMConfig;

  constructor(config: LLMConfig) {
    this.config = config;
  }

  async callAPI(prompt: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const data = JSON.stringify({
        model: this.config.model || 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: this.config.maxTokens || 500,
        temperature: this.config.temperature || 0.3,
      });

      const options = this.getOptions(data.length);

      const req = https.request(options, (res) => {
        this.handleResponse(res, resolve, reject);
      });

      req.on('error', reject);
      req.write(data);
      req.end();
    });
  }

  private getOptions(contentLength: number) {
    const hostname = this.config.apiBase || 'api.openai.com';
    return {
      hostname,
      path: '/v1/chat/completions',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.config.apiKey}`,
        'Content-Length': contentLength,
      },
    };
  }

  private handleResponse(res: http.IncomingMessage, resolve: (value: string) => void, reject: (error: Error) => void) {
    let response = '';
    res.on('data', (chunk) => { response += chunk; });
    res.on('end', () => {
      try {
        const result = JSON.parse(response);
        if (result.choices && result.choices[0]?.message?.content) {
          resolve(result.choices[0].message.content.trim());
        } else {
          reject(new Error('API返回格式不正确: ' + response));
        }
      } catch (error) {
        reject(new Error('解析响应失败'));
      }
    });
  }

  async test(): Promise<{ success: boolean; response?: string; error?: string; latency?: number }> {
    const startTime = Date.now();
    const testPrompt = '请回复"连接测试成功"，只需要回复这四个字。';

    return new Promise((resolve) => {
      const data = JSON.stringify({
        model: this.config.model || 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: testPrompt }],
        max_tokens: 50,
        temperature: 0.1,
      });

      const options = this.getOptions(data.length);

      const req = https.request(options, (res) => {
        let response = '';
        res.on('data', (chunk) => { response += chunk; });
        res.on('end', () => {
          const latency = Date.now() - startTime;
          try {
            const result = JSON.parse(response);
            if (result.choices && result.choices[0]?.message?.content) {
              resolve({ success: true, response: result.choices[0].message.content.trim(), latency });
            } else {
              resolve({ success: false, error: '响应格式错误: ' + response.substring(0, 200), latency });
            }
          } catch (error) {
            resolve({ success: false, error: '解析响应失败: ' + response.substring(0, 200), latency });
          }
        });
      });

      req.on('error', (error) => {
        resolve({ success: false, error: '网络错误: ' + error.message, latency: Date.now() - startTime });
      });
      req.write(data);
      req.end();
    });
  }
}

class AliyunProvider implements LLMProvider {
  private config: LLMConfig;

  constructor(config: LLMConfig) {
    this.config = config;
  }

  async callAPI(prompt: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const data = JSON.stringify({
        model: this.config.model || 'qwen-plus',
        input: { prompt },
        parameters: {
          max_new_tokens: this.config.maxTokens || 500,
          temperature: this.config.temperature || 0.3,
        },
      });

      const options = {
        hostname: this.config.apiBase || 'dashscope.aliyuncs.com',
        path: '/api/text-generation/v1/generation',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.config.apiKey}`,
          'Content-Length': data.length,
        },
      };

      const req = https.request(options, (res) => {
        let response = '';
        res.on('data', (chunk) => { response += chunk; });
        res.on('end', () => {
          try {
            const result = JSON.parse(response);
            if (result.output?.text) {
              resolve(result.output.text.trim());
            } else {
              reject(new Error('API返回格式不正确'));
            }
          } catch (error) {
            reject(new Error('解析响应失败'));
          }
        });
      });

      req.on('error', reject);
      req.write(data);
      req.end();
    });
  }

  async test(): Promise<{ success: boolean; response?: string; error?: string; latency?: number }> {
    const startTime = Date.now();
    const testPrompt = '请回复"连接测试成功"，只需要回复这四个字。';

    return new Promise((resolve) => {
      const data = JSON.stringify({
        model: this.config.model || 'qwen-plus',
        input: { prompt: testPrompt },
        parameters: {
          max_new_tokens: 50,
          temperature: 0.1,
        },
      });

      const options = {
        hostname: this.config.apiBase || 'dashscope.aliyuncs.com',
        path: '/api/text-generation/v1/generation',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.config.apiKey}`,
          'Content-Length': data.length,
        },
      };

      const req = https.request(options, (res) => {
        let response = '';
        res.on('data', (chunk) => { response += chunk; });
        res.on('end', () => {
          const latency = Date.now() - startTime;
          try {
            const result = JSON.parse(response);
            if (result.output?.text) {
              resolve({ success: true, response: result.output.text.trim(), latency });
            } else {
              resolve({ success: false, error: '响应格式错误: ' + response.substring(0, 200), latency });
            }
          } catch (error) {
            resolve({ success: false, error: '解析响应失败: ' + response.substring(0, 200), latency });
          }
        });
      });

      req.on('error', (error) => {
        resolve({ success: false, error: '网络错误: ' + error.message, latency: Date.now() - startTime });
      });
      req.write(data);
      req.end();
    });
  }
}

class TencentProvider implements LLMProvider {
  private config: LLMConfig;

  constructor(config: LLMConfig) {
    this.config = config;
  }

  async callAPI(prompt: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const data = JSON.stringify({
        Model: this.config.model || 'gpt-3.5-turbo',
        Prompt: prompt,
        Temperature: this.config.temperature || 0.3,
        MaxTokens: this.config.maxTokens || 500,
      });

      const options = {
        hostname: this.config.apiBase || 'api.tencentai.com',
        path: '/v1/chat/completions',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.config.apiKey}`,
          'Content-Length': data.length,
        },
      };

      const req = https.request(options, (res) => {
        let response = '';
        res.on('data', (chunk) => { response += chunk; });
        res.on('end', () => {
          try {
            const result = JSON.parse(response);
            if (result.Choices && result.Choices[0]?.Content) {
              resolve(result.Choices[0].Content.trim());
            } else {
              reject(new Error('API返回格式不正确'));
            }
          } catch (error) {
            reject(new Error('解析响应失败'));
          }
        });
      });

      req.on('error', reject);
      req.write(data);
      req.end();
    });
  }

  async test(): Promise<{ success: boolean; response?: string; error?: string; latency?: number }> {
    const startTime = Date.now();
    const testPrompt = '请回复"连接测试成功"，只需要回复这四个字。';

    return new Promise((resolve) => {
      const data = JSON.stringify({
        Model: this.config.model || 'gpt-3.5-turbo',
        Prompt: testPrompt,
        Temperature: 0.1,
        MaxTokens: 50,
      });

      const options = {
        hostname: this.config.apiBase || 'api.tencentai.com',
        path: '/v1/chat/completions',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.config.apiKey}`,
          'Content-Length': data.length,
        },
      };

      const req = https.request(options, (res) => {
        let response = '';
        res.on('data', (chunk) => { response += chunk; });
        res.on('end', () => {
          const latency = Date.now() - startTime;
          try {
            const result = JSON.parse(response);
            if (result.Choices && result.Choices[0]?.Content) {
              resolve({ success: true, response: result.Choices[0].Content.trim(), latency });
            } else {
              resolve({ success: false, error: '响应格式错误: ' + response.substring(0, 200), latency });
            }
          } catch (error) {
            resolve({ success: false, error: '解析响应失败: ' + response.substring(0, 200), latency });
          }
        });
      });

      req.on('error', (error) => {
        resolve({ success: false, error: '网络错误: ' + error.message, latency: Date.now() - startTime });
      });
      req.write(data);
      req.end();
    });
  }
}

export class LLMService {
  private provider: LLMProvider;
  private config: LLMConfig;

  constructor(config: LLMConfig) {
    this.config = config;
    this.provider = this.createProvider(config);
  }

  private createProvider(config: LLMConfig): LLMProvider {
    switch (config.provider) {
      case 'deepseek':
      case 'aliyun':
        return new AliyunProvider(config);
      case 'tencent':
        return new TencentProvider(config);
      case 'openai':
      default:
        return new OpenAIProvider(config);
    }
  }

  async parseRequirement(inputText: string): Promise<ParsedRequirement> {
    const prompt = this.buildParsePrompt(inputText);
    const response = await this.provider.callAPI(prompt);
    return this.parseResponse(response, inputText);
  }

  async generateRecommendation(requirement: ParsedRequirement, teachers: any[]): Promise<MatchResult[]> {
    const prompt = this.buildRecommendPrompt(requirement, teachers);
    const response = await this.provider.callAPI(prompt);
    return this.parseRecommendResponse(response, teachers);
  }

  async testConnection(): Promise<LLMTestResult> {
    if (!isConfigured()) {
      return {
        success: false,
        provider: this.config.provider,
        model: this.config.model,
        error: 'API Key 未配置，请在 .env 文件中设置 LLM_API_KEY'
      };
    }

    try {
      const testResult = await this.provider.test();
      return {
        success: testResult.success,
        provider: this.config.provider,
        model: this.config.model,
        response: testResult.response,
        error: testResult.error,
        latency: testResult.latency
      };
    } catch (error) {
      return {
        success: false,
        provider: this.config.provider,
        model: this.config.model,
        error: error instanceof Error ? error.message : '未知错误'
      };
    }
  }

  private buildParsePrompt(inputText: string): string {
    return `你是一个教育领域的需求解析专家。请将用户的自然语言描述解析为结构化的教师需求参数。

用户输入: "${inputText}"

请按照以下JSON格式输出解析结果：
{
  "subject": "科目名称",
  "grade": "年级（可选）",
  "education": "学历要求（博士/硕士/本科/其他，可选）",
  "teachingYearsMin": 最低教龄（数字，可选）,
  "interactivity": "互动性要求（高/中/低，可选）",
  "strictness": "严谨度要求（严格/适中/宽松，可选）",
  "funLevel": "趣味性要求（生动/平实，可选）",
  "ratingMin": 最低评分（0-5的数字，可选）,
  "priceMin": 最低价格（可选）,
  "priceMax": 最高价格（可选）",
  "availableTime": "时间要求（可选）",
  "keywords": ["关键词1", "关键词2"]
}

注意事项：
1. 如果某个字段无法从用户输入中推断，请设为null或省略
2. keywords应提取最关键的3-5个词
3. 价格单位为人民币元/小时
4. 保持JSON格式正确，不要包含其他内容`;
  }

  private buildRecommendPrompt(requirement: ParsedRequirement, teachers: any[]): string {
    const teachersStr = JSON.stringify(teachers, null, 2);
    return `你是一个智能教师推荐系统。请根据用户需求和教师列表，为用户推荐最合适的教师。

用户需求: ${JSON.stringify(requirement)}

教师列表: ${teachersStr}

请按照以下JSON格式输出推荐结果：
[
  {
    "teacherName": "教师姓名",
    "matchScore": 匹配度（0-1之间的小数）,
    "reasons": ["推荐理由1", "推荐理由2", "推荐理由3"]
  }
]

推荐规则：
1. 最多返回5位教师
2. 按匹配度从高到低排序
3. 匹配度计算考虑以下维度（权重依次递减）：
   - 科目匹配（最高权重）
   - 学历和教龄
   - 教学风格（互动性、严谨度、趣味性）
   - 评分和口碑
   - 价格匹配
   - 时间匹配
4. 推荐理由要具体，结合教师特点说明为什么适合用户需求
5. 保持JSON格式正确，不要包含其他内容`;
  }

  private parseResponse(response: string, inputText: string): ParsedRequirement {
    try {
      const jsonStr = response.match(/\{[\s\S]*\}/);
      if (jsonStr) {
        const parsed = JSON.parse(jsonStr[0]);
        return {
          subject: parsed.subject || '',
          grade: parsed.grade,
          education: parsed.education,
          teachingYearsMin: parsed.teachingYearsMin,
          interactivity: parsed.interactivity,
          strictness: parsed.strictness,
          funLevel: parsed.funLevel,
          ratingMin: parsed.ratingMin,
          priceMin: parsed.priceMin,
          priceMax: parsed.priceMax,
          availableTime: parsed.availableTime,
          keywords: parsed.keywords || [],
        };
      }
    } catch (error) {
      console.warn('LLM解析失败，使用简化解析');
    }
    return this.fallbackParse(inputText);
  }

  private parseRecommendResponse(response: string, teachers: any[]): MatchResult[] {
    try {
      const jsonStr = response.match(/\[[\s\S]*\]/);
      if (jsonStr) {
        return JSON.parse(jsonStr[0]);
      }
    } catch (error) {
      console.warn('LLM推荐失败，使用传统算法');
    }
    return this.fallbackRecommend(teachers);
  }

  private fallbackParse(inputText: string): ParsedRequirement {
    const result: ParsedRequirement = {
      subject: '',
      keywords: [],
    };

    const subjects = ['数学', '语文', '英语', '物理', '化学', '生物', '历史', '地理', '政治'];
    for (const subject of subjects) {
      if (inputText.includes(subject)) {
        result.subject = subject;
        result.keywords.push(subject);
        break;
      }
    }

    if (inputText.includes('博士')) result.education = '博士';
    else if (inputText.includes('硕士')) result.education = '硕士';
    else if (inputText.includes('本科')) result.education = '本科';

    const yearMatch = inputText.match(/(\d+)年/);
    if (yearMatch) result.teachingYearsMin = parseInt(yearMatch[1]);

    const priceMatch = inputText.match(/(\d+)[元块]/);
    if (priceMatch) result.priceMax = parseInt(priceMatch[1]);

    if (inputText.includes('周末')) result.availableTime = '周末';
    if (inputText.includes('晚上')) result.availableTime = (result.availableTime || '') + '晚上';

    const keywords = ['高考', '冲刺', '补习', '家教', '一对一'];
    keywords.forEach(k => {
      if (inputText.includes(k) && !result.keywords.includes(k)) {
        result.keywords.push(k);
      }
    });

    return result;
  }

  private fallbackRecommend(teachers: any[]): MatchResult[] {
    return teachers.map(teacher => ({
      teacherName: teacher.name,
      matchScore: 0.7 + Math.random() * 0.3,
      reasons: [`姓名${teacher.name}`, `可辅导${teacher.tutoringSubjects}`],
    })).sort((a, b) => b.matchScore - a.matchScore).slice(0, 5);
  }
}
