import * as fs from 'fs';
import * as path from 'path';
import { Teacher, TeacherCreateInput, TeacherStatus } from '../models';
import { TeacherDAO } from './teacher.dao';

interface CSVTeacherRow {
    姓名: string;
    状态?: string;
    配课必看?: string;
    可辅导领域?: string;
    自我介绍?: string;
    本科院校?: string;
    本科专业?: string;
    硕士院校?: string;
    硕士专业?: string;
    博士院校?: string;
    博士专业?: string;
    博士后院校?: string;
    博士后研究方向?: string;
    可辅导科目?: string;
    可辅导编程语言科研工具?: string;
    可辅导国际课程?: string;
}

export class CSVService {
    private static parseCSVLine(line: string): string[] {
        const result: string[] = [];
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

    private static escapeCSVField(value: string | undefined | null): string {
        if (value === undefined || value === null) return '';
        const str = String(value);
        if (str.includes(',') || str.includes('"') || str.includes('\n')) {
            return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
    }

    static importFromCSV(filePath: string): { success: number; failed: number; errors: string[] } {
        const result = { success: 0, failed: 0, errors: [] as string[] };
        
        if (!fs.existsSync(filePath)) {
            result.errors.push(`文件不存在: ${filePath}`);
            return result;
        }
        
        try {
            const content = fs.readFileSync(filePath, 'utf-8');
            const lines = content.split(/\r?\n/).filter(line => line.trim());
            
            if (lines.length < 2) {
                result.errors.push('CSV文件至少需要包含标题行和一行数据');
                return result;
            }
            
            const headers = this.parseCSVLine(lines[0]);
            const headerMap = this.createHeaderMap(headers);
            
            for (let i = 1; i < lines.length; i++) {
                const line = lines[i].trim();
                if (!line) continue;
                
                try {
                    const values = this.parseCSVLine(line);
                    const row = this.mapRowToObject(headers, values);
                    
                    if (!row['姓名']) {
                        result.errors.push(`第 ${i + 1} 行: 姓名不能为空`);
                        result.failed++;
                        continue;
                    }
                    
                    const input: TeacherCreateInput = {
                        name: row['姓名'] || '',
                        status: this.parseStatus(row['状态']),
                        watchNotes: row['配课必看'] || '',
                        tutoringAreas: row['可辅导领域'] || '',
                        selfIntro: row['自我介绍'] || '',
                        bachelorSchool: row['本科院校'] || '',
                        bachelorMajor: row['本科专业'] || '',
                        masterSchool: row['硕士院校'] || '',
                        masterMajor: row['硕士专业'] || '',
                        doctoralSchool: row['博士院校'] || '',
                        doctoralMajor: row['博士专业'] || '',
                        postdocSchool: row['博士后院校'] || '',
                        postdocResearch: row['博士后研究方向'] || '',
                        tutoringSubjects: row['可辅导科目'] || '',
                        tutoringLanguages: row['可辅导编程语言科研工具'] || '',
                        tutoringInternational: row['可辅导国际课程'] || '',
                    };
                    
                    TeacherDAO.create(input);
                    result.success++;
                } catch (error) {
                    result.errors.push(`第 ${i + 1} 行: ${error instanceof Error ? error.message : '未知错误'}`);
                    result.failed++;
                }
            }
        } catch (error) {
            result.errors.push(`读取CSV文件失败: ${error instanceof Error ? error.message : '未知错误'}`);
        }
        
        return result;
    }

    private static createHeaderMap(headers: string[]): Record<string, number> {
        const map: Record<string, number> = {};
        headers.forEach((header, index) => {
            map[header] = index;
        });
        return map;
    }

    private static mapRowToObject(headers: string[], values: string[]): Record<string, string> {
        const obj: Record<string, string> = {};
        headers.forEach((header, index) => {
            obj[header] = values[index] || '';
        });
        return obj;
    }

    static exportToCSV(teachers: Teacher[], filePath: string): boolean {
        try {
            const headers = [
                'ID',
                '姓名',
                '状态',
                '配课必看',
                '可辅导领域',
                '自我介绍',
                '本科院校',
                '本科专业',
                '硕士院校',
                '硕士专业',
                '博士院校',
                '博士专业',
                '博士后院校',
                '博士后研究方向',
                '可辅导科目',
                '可辅导编程语言科研工具',
                '可辅导国际课程',
                '创建时间',
                '更新时间'
            ];
            
            const rows: string[] = [];
            rows.push(headers.join(','));
            
            teachers.forEach(t => {
                const bachelor = t.educationInfo.find(e => e.level === '本科');
                const master = t.educationInfo.find(e => e.level === '硕士');
                const doctoral = t.educationInfo.find(e => e.level === '博士');
                const postdoc = t.educationInfo.find(e => e.level === '博士后');
                
                const row = [
                    String(t.id),
                    this.escapeCSVField(t.name),
                    this.escapeCSVField(t.status),
                    this.escapeCSVField(t.watchNotes),
                    this.escapeCSVField(t.tutoringAreas),
                    this.escapeCSVField(t.selfIntro),
                    this.escapeCSVField(bachelor?.school || ''),
                    this.escapeCSVField(bachelor?.major || ''),
                    this.escapeCSVField(master?.school || ''),
                    this.escapeCSVField(master?.major || ''),
                    this.escapeCSVField(doctoral?.school || ''),
                    this.escapeCSVField(doctoral?.major || ''),
                    this.escapeCSVField(postdoc?.school || ''),
                    this.escapeCSVField(postdoc?.major || ''),
                    this.escapeCSVField(t.tutoringSubjects),
                    this.escapeCSVField(t.tutoringLanguages),
                    this.escapeCSVField(t.tutoringInternational),
                    this.escapeCSVField(t.createdAt),
                    this.escapeCSVField(t.updatedAt)
                ];
                
                rows.push(row.join(','));
            });
            
            const dir = path.dirname(filePath);
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
            }
            
            fs.writeFileSync(filePath, '\ufeff' + rows.join('\n'), 'utf-8');
            return true;
        } catch (error) {
            console.error('导出CSV失败:', error);
            return false;
        }
    }

    static generateTemplate(filePath: string): boolean {
        try {
            const headers = [
                '姓名',
                '状态',
                '配课必看',
                '可辅导领域',
                '自我介绍',
                '本科院校',
                '本科专业',
                '硕士院校',
                '硕士专业',
                '博士院校',
                '博士专业',
                '博士后院校',
                '博士后研究方向',
                '可辅导科目',
                '可辅导编程语言科研工具',
                '可辅导国际课程'
            ];
            
            const exampleRow = [
                '张老师',
                '已定薪',
                '需要有Alevel数学基础',
                '数学,物理',
                '清华大学数学系博士毕业，有丰富的Alevel教学经验',
                '北京大学',
                '数学与应用数学',
                '清华大学',
                '应用数学',
                '清华大学',
                '数学',
                '',
                '',
                'Alevel数学,Alevel物理,IB数学,微积分,线性代数',
                'Python,Matlab,Mathematica',
                'Alevel,IB,AP'
            ];
            
            const rows = [
                headers.join(','),
                exampleRow.map(v => this.escapeCSVField(v)).join(',')
            ];
            
            const dir = path.dirname(filePath);
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
            }
            
            fs.writeFileSync(filePath, '\ufeff' + rows.join('\n'), 'utf-8');
            return true;
        } catch (error) {
            console.error('生成CSV模板失败:', error);
            return false;
        }
    }

    private static parseStatus(value?: string): Teacher['status'] {
        if (!value) return '定薪中';
        const map: Record<string, Teacher['status']> = {
            '定薪中': '定薪中',
            '已定薪': '已定薪',
            '已上课': '已上课',
            '不合作': '不合作',
        };
        return map[value] || '定薪中';
    }
}
