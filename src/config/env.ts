import dotenv from 'dotenv';

dotenv.config();

export interface EnvConfig {
  llm: {
    provider: string;
    apiKey: string;
    model: string;
    alibabaApiKey?: string;
    alibabaApiSecret?: string;
    tencentSecretId?: string;
    tencentSecretKey?: string;
  };
  database: {
    name: string;
    path: string;
  };
  app: {
    name: string;
    port: number;
    logLevel: string;
  };
}

export const config: EnvConfig = {
  llm: {
    provider: process.env.LLM_PROVIDER || 'deepseek',
    apiKey: process.env.LLM_API_KEY || '',
    model: process.env.LLM_MODEL || 'deepseek-v4-flash',
    alibabaApiKey: process.env.ALIBABA_API_KEY,
    alibabaApiSecret: process.env.ALIBABA_API_SECRET,
    tencentSecretId: process.env.TENCENT_SECRET_ID,
    tencentSecretKey: process.env.TENCENT_SECRET_KEY,
  },
  database: {
    name: process.env.DATABASE_NAME || 'teacher_recommender',
    path: process.env.DATABASE_PATH || 'data/',
  },
  app: {
    name: process.env.APP_NAME || 'AI教师推荐系统',
    port: parseInt(process.env.APP_PORT || '3000'),
    logLevel: process.env.LOG_LEVEL || 'info',
  },
};

export const isLLMConfigured = (): boolean => {
  return config.llm.apiKey !== '';
};

export const getLLMProvider = (): string => {
  return config.llm.provider;
};

export const getLLMApiKey = (): string => {
  return config.llm.apiKey;
};

export const getLLMModel = (): string => {
  return config.llm.model;
};