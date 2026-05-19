import initSqlJs, { Database } from 'sql.js';
import * as path from 'path';
import * as fs from 'fs';

let db: Database | null = null;
let dbPath: string = '';

export async function initDatabase(dbFilePath?: string): Promise<Database> {
  if (db) {
    return db;
  }

  const SQL = await initSqlJs();
  
  dbPath = dbFilePath || path.join(process.cwd(), 'data', 'teachers.db');
  
  const dbDir = path.dirname(dbPath);
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  if (fs.existsSync(dbPath)) {
    const buffer = fs.readFileSync(dbPath);
    db = new SQL.Database(buffer);
  } else {
    db = new SQL.Database();
  }

  createTables(db);
  
  return db;
}

function createTables(database: Database): void {
  database.run(`
    CREATE TABLE IF NOT EXISTS teachers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      watch_notes TEXT DEFAULT '',
      tutoring_areas TEXT DEFAULT '',
      self_intro TEXT DEFAULT '',
      status TEXT DEFAULT '定薪中',
      bachelor_school TEXT DEFAULT '',
      bachelor_major TEXT DEFAULT '',
      master_school TEXT DEFAULT '',
      master_major TEXT DEFAULT '',
      doctoral_school TEXT DEFAULT '',
      doctoral_major TEXT DEFAULT '',
      postdoc_school TEXT DEFAULT '',
      postdoc_research TEXT DEFAULT '',
      tutoring_subjects TEXT DEFAULT '',
      tutoring_languages TEXT DEFAULT '',
      tutoring_international TEXT DEFAULT '',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  database.run(`
    CREATE TABLE IF NOT EXISTS student_requirements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      subject TEXT,
      grade TEXT,
      education_required TEXT,
      teaching_years_min INTEGER,
      interactivity TEXT,
      strictness TEXT,
      fun_level TEXT,
      rating_min REAL,
      price_min INTEGER,
      price_max INTEGER,
      available_time TEXT,
      keywords TEXT,
      raw_input TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  database.run(`
    CREATE TABLE IF NOT EXISTS recommendation_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      requirement_id INTEGER NOT NULL,
      teacher_id INTEGER NOT NULL,
      match_score REAL NOT NULL,
      match_reason TEXT,
      rank INTEGER DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (requirement_id) REFERENCES student_requirements(id),
      FOREIGN KEY (teacher_id) REFERENCES teachers(id)
    )
  `);

  saveDatabase();
}

export function saveDatabase(): void {
  if (db && dbPath) {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(dbPath, buffer);
  }
}

export function getDatabase(): Database {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return db;
}

export function closeDatabase(): void {
  if (db) {
    saveDatabase();
    db.close();
    db = null;
  }
}
