import { getDatabase, saveDatabase } from '../utils/database';
import { Teacher, TeacherCreateInput, TeacherUpdateInput, EducationInfo, TeacherStatus } from '../models';

function rowToTeacher(row: any[]): Teacher {
  const educationInfo: EducationInfo[] = [];
  
  if (row[6]) {
    educationInfo.push({ level: '本科', school: row[6], major: row[7] || '' });
  }
  if (row[8]) {
    educationInfo.push({ level: '硕士', school: row[8], major: row[9] || '' });
  }
  if (row[10]) {
    educationInfo.push({ level: '博士', school: row[10], major: row[11] || '' });
  }
  if (row[12]) {
    educationInfo.push({ level: '博士后', school: row[12], major: row[13] || '' });
  }

  return {
    id: row[0] as number,
    name: row[1] as string,
    watchNotes: row[2] as string,
    tutoringAreas: row[3] as string,
    selfIntro: row[4] as string,
    status: row[5] as TeacherStatus,
    educationInfo,
    tutoringSubjects: row[14] as string,
    tutoringLanguages: row[15] as string,
    tutoringInternational: row[16] as string,
    createdAt: row[17] as string,
    updatedAt: row[18] as string,
  };
}

export class TeacherDAO {
  static create(input: TeacherCreateInput): Teacher {
    const db = getDatabase();
    
    db.run(`
      INSERT INTO teachers (
        name, watch_notes, tutoring_areas, self_intro, status,
        bachelor_school, bachelor_major,
        master_school, master_major,
        doctoral_school, doctoral_major,
        postdoc_school, postdoc_research,
        tutoring_subjects, tutoring_languages, tutoring_international
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      input.name,
      input.watchNotes || '',
      input.tutoringAreas || '',
      input.selfIntro || '',
      input.status || '定薪中',
      input.bachelorSchool || '',
      input.bachelorMajor || '',
      input.masterSchool || '',
      input.masterMajor || '',
      input.doctoralSchool || '',
      input.doctoralMajor || '',
      input.postdocSchool || '',
      input.postdocResearch || '',
      input.tutoringSubjects || '',
      input.tutoringLanguages || '',
      input.tutoringInternational || '',
    ]);

    const result = db.exec('SELECT last_insert_rowid() as id');
    const id = result[0]?.values[0]?.[0] as number;
    
    saveDatabase();
    
    return this.findById(id)!;
  }

  static findById(id: number): Teacher | null {
    const db = getDatabase();
    const result = db.exec(`
      SELECT id, name, watch_notes, tutoring_areas, self_intro, status,
             bachelor_school, bachelor_major,
             master_school, master_major,
             doctoral_school, doctoral_major,
             postdoc_school, postdoc_research,
             tutoring_subjects, tutoring_languages, tutoring_international,
             created_at, updated_at
      FROM teachers WHERE id = ?
    `, [id]);

    if (!result[0] || !result[0].values[0]) {
      return null;
    }

    return rowToTeacher(result[0].values[0] as any[]);
  }

  static findAll(): Teacher[] {
    const db = getDatabase();
    const result = db.exec(`
      SELECT id, name, watch_notes, tutoring_areas, self_intro, status,
             bachelor_school, bachelor_major,
             master_school, master_major,
             doctoral_school, doctoral_major,
             postdoc_school, postdoc_research,
             tutoring_subjects, tutoring_languages, tutoring_international,
             created_at, updated_at
      FROM teachers ORDER BY id DESC
    `);

    if (!result[0]) {
      return [];
    }

    return result[0].values.map(row => rowToTeacher(row as any[]));
  }

  static findWithFilter(filter: Partial<Teacher>): Teacher[] {
    const db = getDatabase();
    const conditions: string[] = [];
    const values: any[] = [];

    if (filter.name) {
      conditions.push('name LIKE ?');
      values.push(`%${filter.name}%`);
    }
    if (filter.status) {
      conditions.push('status = ?');
      values.push(filter.status);
    }
    if (filter.tutoringSubjects) {
      conditions.push('tutoring_subjects LIKE ?');
      values.push(`%${filter.tutoringSubjects}%`);
    }
    if (filter.tutoringAreas) {
      conditions.push('tutoring_areas LIKE ?');
      values.push(`%${filter.tutoringAreas}%`);
    }
    if (filter.tutoringLanguages) {
      conditions.push('tutoring_languages LIKE ?');
      values.push(`%${filter.tutoringLanguages}%`);
    }
    if (filter.tutoringInternational) {
      conditions.push('tutoring_international LIKE ?');
      values.push(`%${filter.tutoringInternational}%`);
    }

    let sql = `
      SELECT id, name, watch_notes, tutoring_areas, self_intro, status,
             bachelor_school, bachelor_major,
             master_school, master_major,
             doctoral_school, doctoral_major,
             postdoc_school, postdoc_research,
             tutoring_subjects, tutoring_languages, tutoring_international,
             created_at, updated_at
      FROM teachers
    `;
    
    if (conditions.length > 0) {
      sql += ` WHERE ${conditions.join(' AND ')}`;
    }
    
    sql += ' ORDER BY id DESC';

    const result = db.exec(sql, values);

    if (!result[0]) {
      return [];
    }

    return result[0].values.map(row => rowToTeacher(row as any[]));
  }

  static update(input: TeacherUpdateInput): Teacher | null {
    const db = getDatabase();
    const existing = this.findById(input.id);
    
    if (!existing) {
      return null;
    }
    
    const updates: string[] = [];
    const values: any[] = [];
    
    if (input.name !== undefined) { updates.push('name = ?'); values.push(input.name); }
    if (input.watchNotes !== undefined) { updates.push('watch_notes = ?'); values.push(input.watchNotes); }
    if (input.tutoringAreas !== undefined) { updates.push('tutoring_areas = ?'); values.push(input.tutoringAreas); }
    if (input.selfIntro !== undefined) { updates.push('self_intro = ?'); values.push(input.selfIntro); }
    if (input.status !== undefined) { updates.push('status = ?'); values.push(input.status); }
    if (input.bachelorSchool !== undefined) { updates.push('bachelor_school = ?'); values.push(input.bachelorSchool); }
    if (input.bachelorMajor !== undefined) { updates.push('bachelor_major = ?'); values.push(input.bachelorMajor); }
    if (input.masterSchool !== undefined) { updates.push('master_school = ?'); values.push(input.masterSchool); }
    if (input.masterMajor !== undefined) { updates.push('master_major = ?'); values.push(input.masterMajor); }
    if (input.doctoralSchool !== undefined) { updates.push('doctoral_school = ?'); values.push(input.doctoralSchool); }
    if (input.doctoralMajor !== undefined) { updates.push('doctoral_major = ?'); values.push(input.doctoralMajor); }
    if (input.postdocSchool !== undefined) { updates.push('postdoc_school = ?'); values.push(input.postdocSchool); }
    if (input.postdocResearch !== undefined) { updates.push('postdoc_research = ?'); values.push(input.postdocResearch); }
    if (input.tutoringSubjects !== undefined) { updates.push('tutoring_subjects = ?'); values.push(input.tutoringSubjects); }
    if (input.tutoringLanguages !== undefined) { updates.push('tutoring_languages = ?'); values.push(input.tutoringLanguages); }
    if (input.tutoringInternational !== undefined) { updates.push('tutoring_international = ?'); values.push(input.tutoringInternational); }
    
    updates.push('updated_at = CURRENT_TIMESTAMP');
    values.push(input.id);
    
    const sql = `UPDATE teachers SET ${updates.join(', ')} WHERE id = ?`;
    db.run(sql, values);
    
    saveDatabase();
    
    return this.findById(input.id);
  }

  static delete(id: number): boolean {
    const db = getDatabase();
    const existing = this.findById(id);
    
    if (!existing) {
      return false;
    }
    
    db.run('DELETE FROM teachers WHERE id = ?', [id]);
    saveDatabase();
    
    return true;
  }

  static clear(): void {
    const db = getDatabase();
    db.run('DELETE FROM teachers');
    saveDatabase();
  }

  static count(): number {
    const db = getDatabase();
    const result = db.exec('SELECT COUNT(*) as count FROM teachers');
    return result[0]?.values[0]?.[0] as number || 0;
  }

  static search(keyword: string): Teacher[] {
    const db = getDatabase();
    const searchPattern = `%${keyword}%`;
    
    const result = db.exec(`
      SELECT id, name, watch_notes, tutoring_areas, self_intro, status,
             bachelor_school, bachelor_major,
             master_school, master_major,
             doctoral_school, doctoral_major,
             postdoc_school, postdoc_research,
             tutoring_subjects, tutoring_languages, tutoring_international,
             created_at, updated_at
      FROM teachers 
      WHERE name LIKE ? 
         OR tutoring_subjects LIKE ?
         OR tutoring_areas LIKE ?
         OR tutoring_languages LIKE ?
         OR tutoring_international LIKE ?
         OR self_intro LIKE ?
      ORDER BY id DESC
    `, [searchPattern, searchPattern, searchPattern, searchPattern, searchPattern, searchPattern]);

    if (!result[0]) {
      return [];
    }

    return result[0].values.map(row => rowToTeacher(row as any[]));
  }

  static findByStatus(status: TeacherStatus): Teacher[] {
    return this.findWithFilter({ status });
  }
}
