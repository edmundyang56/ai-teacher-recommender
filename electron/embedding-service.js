const https = require('https');

class EmbeddingService {
  constructor(provider, apiKey, model) {
    this.provider = provider || 'deepseek';
    this.apiKey = apiKey;
    this.model = model || 'text-embedding-ada-002';
  }

  static getTeacherText(teacher) {
    const parts = [];
    
    parts.push(`姓名: ${teacher.name}`);
    
    if (teacher.tutoringSubjects && teacher.tutoringSubjects) {
      parts.push(`辅导科目: ${teacher.tutoringSubjects}`);
    }
    
    if (teacher.tutoringInternational) {
      parts.push('熟悉国际课程');
    }
    
    if (teacher.educationInfo && teacher.educationInfo.length > 0) {
      parts.push(`学历: ${teacher.educationInfo.map(e => `${e.level} ${e.school}`).join(', ')}`);
    }
    
    if (teacher.selfIntro) {
      parts.push(`介绍: ${teacher.selfIntro}`);
    }
    
    if (teacher.requiredInfo) {
      parts.push(`配课必看: ${teacher.requiredInfo}`);
    }
    
    if (teacher.teachingLevel) {
      parts.push(`教学阶段: ${teacher.teachingLevel}`);
    }
    
    return parts.join('。');
  }

  async getEmbedding(text) {
    return new Promise((resolve, reject) => {
      let options, data;
      
      if (this.provider === 'deepseek') {
        options = {
          hostname: 'api.deepseek.com',
          path: '/v1/embeddings',
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.apiKey}`,
          },
        };
        data = JSON.stringify({
          model: 'text-embedding-ada-002',
          input: text,
        });
      } else if (this.provider === 'openai') {
        options = {
          hostname: 'api.openai.com',
          path: '/v1/embeddings',
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.apiKey}`,
          },
        };
        data = JSON.stringify({
          model: this.model,
          input: text,
        });
      } else if (this.provider === 'aliyun') {
        options = {
          hostname: 'dashscope.aliyuncs.com',
          path: '/api/v1/services/embeddings/text-embedding/text-embedding',
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.apiKey}`,
          },
        };
        data = JSON.stringify({
          model: 'text-embedding-v2',
          input: { texts: [text] },
        });
      } else {
        reject(new Error(`不支持的 Embedding provider: ${this.provider}`));
        return;
      }

      options.headers['Content-Length'] = Buffer.byteLength(data);

      const req = https.request(options, (res) => {
        let response = '';
        res.on('data', (chunk) => { response += chunk; });
        res.on('end', () => {
          try {
            const result = JSON.parse(response);
            let embedding;
            
            if (result.data && result.data[0] && result.data[0].embedding) {
              embedding = result.data[0].embedding;
            } else if (result.output && result.output.embeddings && result.output.embeddings[0]) {
              embedding = result.output.embeddings[0].embedding;
            }
            
            if (embedding) {
              resolve(embedding);
            } else {
              reject(new Error('无法从响应中提取 embedding'));
            }
          } catch (error) {
            reject(new Error(`解析 Embedding 响应失败: ${response.substring(0, 200)}`));
          }
        });
      });

      req.on('error', (error) => {
        reject(new Error('Embedding 请求失败: ' + error.message));
      });
      
      req.write(data);
      req.end();
    });
  }

  static cosineSimilarity(a, b) {
    if (!a || !b || a.length !== b.length) {
      return 0;
    }
    
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;
    
    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }
    
    if (normA === 0 || normB === 0) {
      return 0;
    }
    
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }

  async searchTeachers(requirement, teachers, topK = 10) {
    console.log('正在生成需求 Embedding...');
    const requirementEmbedding = await this.getEmbedding(requirement);
    
    const teachersWithEmbedding = [];
    console.log(`正在为 ${teachers.length} 位教师生成 Embedding...`);
    
    for (let i = 0; i < teachers.length; i++) {
      const teacher = teachers[i];
      let embedding = teacher.embedding;
      
      if (!embedding) {
        try {
          const teacherText = EmbeddingService.getTeacherText(teacher);
          embedding = await this.getEmbedding(teacherText);
        } catch (err) {
          console.warn(`生成教师 ${teacher.name} 的 Embedding 失败，跳过`);
          continue;
        }
      }
      
      teachersWithEmbedding.push({
        ...teacher,
        embedding,
      });
    }
    
    const scoredTeachers = teachersWithEmbedding.map(teacher => ({
      ...teacher,
      similarity: EmbeddingService.cosineSimilarity(requirementEmbedding, teacher.embedding),
    }));
    
    scoredTeachers.sort((a, b) => b.similarity - a.similarity);
    
    console.log('向量检索结果:');
    scoredTeachers.slice(0, topK).forEach((t, i) => {
      console.log(`  ${i + 1}. ${t.name} - 相似度: ${(t.similarity * 100).toFixed(2)}%`);
    });
    
    return scoredTeachers.slice(0, topK);
  }
}

module.exports = EmbeddingService;
