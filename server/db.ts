import fs from 'node:fs/promises';
import path from 'node:path';
import pg from 'pg';
import { createInitialProgress, sanitizeProgressPayload } from '../shared/mastery.js';
import type { CoachEvaluation, ModuleId, UserProgressPayload } from '../shared/types.js';

const { Pool } = pg;

export interface StoredUser {
  id: number;
  email: string;
  displayName: string;
  passwordHash: string;
  createdAt: string;
}

export interface StoredCoachReview {
  id: number;
  userId: number | null;
  moduleId: ModuleId;
  submission: string;
  evaluation: CoachEvaluation;
  createdAt: string;
}

interface LocalDbSchema {
  nextUserId: number;
  nextReviewId: number;
  users: StoredUser[];
  progress: Record<string, UserProgressPayload>;
  coachReviews: StoredCoachReview[];
}

function shouldUseSsl(connectionString: string): boolean | { rejectUnauthorized: boolean } {
  const lower = connectionString.toLowerCase();
  if (lower.includes('sslmode=disable')) return false;
  if (
    lower.includes('localhost') ||
    lower.includes('127.0.0.1') ||
    lower.includes('.railway.internal')
  ) {
    return false;
  }
  return { rejectUnauthorized: false };
}

class DatabaseStore {
  private pool: pg.Pool | null = null;
  private localDbPath: string;
  private writeQueue: Promise<unknown> = Promise.resolve();
  private storageMode: 'postgres' | 'local-json' = 'local-json';

  constructor() {
    this.localDbPath = path.resolve(
      process.cwd(),
      process.env.LOCAL_DB_PATH || './data/local-db.json'
    );
  }

  getStorageMode(): 'postgres' | 'local-json' {
    return this.storageMode;
  }

  async init(): Promise<void> {
    const dbUrl = process.env.DATABASE_URL?.trim();
    if (dbUrl) {
      this.pool = new Pool({
        connectionString: dbUrl,
        ssl: shouldUseSsl(dbUrl),
        max: 10,
        idleTimeoutMillis: 30_000,
      });

      await this.pool.query(`
        CREATE TABLE IF NOT EXISTS users (
          id SERIAL PRIMARY KEY,
          email TEXT UNIQUE NOT NULL,
          display_name TEXT NOT NULL,
          password_hash TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);

      await this.pool.query(`
        CREATE TABLE IF NOT EXISTS user_progress (
          user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
          progress_json JSONB NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);

      await this.pool.query(`
        CREATE TABLE IF NOT EXISTS coach_reviews (
          id SERIAL PRIMARY KEY,
          user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
          module_id TEXT NOT NULL,
          submission TEXT NOT NULL,
          evaluation_json JSONB NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);

      await this.pool.query(`
        CREATE INDEX IF NOT EXISTS idx_coach_reviews_user_module
        ON coach_reviews (user_id, module_id, created_at DESC);
      `);

      this.storageMode = 'postgres';
      console.log('[db] PostgreSQL verbunden und Schema geprüft.');
      return;
    }

    await this.ensureLocalDbFile();
    this.storageMode = 'local-json';
    console.log(`[db] Keine DATABASE_URL gesetzt — lokaler JSON-Fallback aktiv (${this.localDbPath}).`);
  }

  private async ensureLocalDbFile(): Promise<void> {
    await fs.mkdir(path.dirname(this.localDbPath), { recursive: true });
    try {
      await fs.access(this.localDbPath);
    } catch {
      const initial: LocalDbSchema = {
        nextUserId: 1,
        nextReviewId: 1,
        users: [],
        progress: {},
        coachReviews: [],
      };
      await this.writeLocalDb(initial);
    }
  }

  private async readLocalDb(): Promise<LocalDbSchema> {
    await this.ensureLocalDbFile();
    const raw = await fs.readFile(this.localDbPath, 'utf8');
    try {
      const parsed = JSON.parse(raw) as Partial<LocalDbSchema>;
      return {
        nextUserId: parsed.nextUserId ?? 1,
        nextReviewId: parsed.nextReviewId ?? 1,
        users: Array.isArray(parsed.users) ? parsed.users : [],
        progress: parsed.progress && typeof parsed.progress === 'object' ? parsed.progress : {},
        coachReviews: Array.isArray(parsed.coachReviews) ? parsed.coachReviews : [],
      };
    } catch {
      return {
        nextUserId: 1,
        nextReviewId: 1,
        users: [],
        progress: {},
        coachReviews: [],
      };
    }
  }

  private async writeLocalDb(data: LocalDbSchema): Promise<void> {
    const dir = path.dirname(this.localDbPath);
    await fs.mkdir(dir, { recursive: true });
    const tmpPath = `${this.localDbPath}.tmp-${process.pid}-${Date.now()}`;
    await fs.writeFile(tmpPath, JSON.stringify(data, null, 2), 'utf8');
    await fs.rename(tmpPath, this.localDbPath);
  }

  private runLocalSerialized<T>(fn: () => Promise<T>): Promise<T> {
    const next = this.writeQueue.then(fn, fn);
    this.writeQueue = next.then(
      () => undefined,
      () => undefined
    );
    return next;
  }

  async findUserByEmail(email: string): Promise<StoredUser | null> {
    const normalized = email.trim().toLowerCase();
    if (this.pool) {
      const res = await this.pool.query(
        `SELECT id, email, display_name, password_hash, created_at
         FROM users WHERE LOWER(email) = $1 LIMIT 1`,
        [normalized]
      );
      if (res.rows.length === 0) return null;
      const r = res.rows[0];
      return {
        id: r.id,
        email: r.email,
        displayName: r.display_name,
        passwordHash: r.password_hash,
        createdAt: new Date(r.created_at).toISOString(),
      };
    }

    const db = await this.readLocalDb();
    return db.users.find((u) => u.email.toLowerCase() === normalized) ?? null;
  }

  async findUserById(id: number): Promise<StoredUser | null> {
    if (this.pool) {
      const res = await this.pool.query(
        `SELECT id, email, display_name, password_hash, created_at
         FROM users WHERE id = $1 LIMIT 1`,
        [id]
      );
      if (res.rows.length === 0) return null;
      const r = res.rows[0];
      return {
        id: r.id,
        email: r.email,
        displayName: r.display_name,
        passwordHash: r.password_hash,
        createdAt: new Date(r.created_at).toISOString(),
      };
    }

    const db = await this.readLocalDb();
    return db.users.find((u) => u.id === id) ?? null;
  }

  async createUser(params: {
    email: string;
    displayName: string;
    passwordHash: string;
  }): Promise<StoredUser> {
    const email = params.email.trim().toLowerCase();
    const displayName = params.displayName.trim();

    if (this.pool) {
      const res = await this.pool.query(
        `INSERT INTO users (email, display_name, password_hash)
         VALUES ($1, $2, $3)
         RETURNING id, email, display_name, password_hash, created_at`,
        [email, displayName, params.passwordHash]
      );
      const r = res.rows[0];
      return {
        id: r.id,
        email: r.email,
        displayName: r.display_name,
        passwordHash: r.password_hash,
        createdAt: new Date(r.created_at).toISOString(),
      };
    }

    return this.runLocalSerialized(async () => {
      const db = await this.readLocalDb();
      if (db.users.some((u) => u.email.toLowerCase() === email)) {
        const err = new Error('USER_EXISTS') as Error & { code?: string };
        err.code = '23505';
        throw err;
      }
      const user: StoredUser = {
        id: db.nextUserId++,
        email,
        displayName,
        passwordHash: params.passwordHash,
        createdAt: new Date().toISOString(),
      };
      db.users.push(user);
      await this.writeLocalDb(db);
      return user;
    });
  }

  async getUserProgress(userId: number): Promise<UserProgressPayload> {
    if (this.pool) {
      const res = await this.pool.query(
        `SELECT progress_json FROM user_progress WHERE user_id = $1 LIMIT 1`,
        [userId]
      );
      if (res.rows.length === 0) return createInitialProgress();
      return sanitizeProgressPayload(res.rows[0].progress_json) ?? createInitialProgress();
    }

    const db = await this.readLocalDb();
    const raw = db.progress[String(userId)];
    return sanitizeProgressPayload(raw) ?? createInitialProgress();
  }

  async saveUserProgress(
    userId: number,
    progress: UserProgressPayload
  ): Promise<UserProgressPayload> {
    const clean = sanitizeProgressPayload(progress) ?? createInitialProgress();
    clean.updatedAt = new Date().toISOString();

    if (this.pool) {
      await this.pool.query(
        `INSERT INTO user_progress (user_id, progress_json, updated_at)
         VALUES ($1, $2::jsonb, NOW())
         ON CONFLICT (user_id)
         DO UPDATE SET progress_json = EXCLUDED.progress_json, updated_at = NOW()`,
        [userId, JSON.stringify(clean)]
      );
      return clean;
    }

    return this.runLocalSerialized(async () => {
      const db = await this.readLocalDb();
      db.progress[String(userId)] = clean;
      await this.writeLocalDb(db);
      return clean;
    });
  }

  async saveCoachReview(params: {
    userId: number | null;
    moduleId: ModuleId;
    submission: string;
    evaluation: CoachEvaluation;
  }): Promise<StoredCoachReview> {
    if (this.pool) {
      const res = await this.pool.query(
        `INSERT INTO coach_reviews (user_id, module_id, submission, evaluation_json)
         VALUES ($1, $2, $3, $4::jsonb)
         RETURNING id, user_id, module_id, submission, evaluation_json, created_at`,
        [
          params.userId,
          params.moduleId,
          params.submission.slice(0, 12_000),
          JSON.stringify(params.evaluation),
        ]
      );
      const r = res.rows[0];
      return {
        id: r.id,
        userId: r.user_id,
        moduleId: r.module_id,
        submission: r.submission,
        evaluation: r.evaluation_json,
        createdAt: new Date(r.created_at).toISOString(),
      };
    }

    return this.runLocalSerialized(async () => {
      const db = await this.readLocalDb();
      const review: StoredCoachReview = {
        id: db.nextReviewId++,
        userId: params.userId,
        moduleId: params.moduleId,
        submission: params.submission.slice(0, 12_000),
        evaluation: params.evaluation,
        createdAt: new Date().toISOString(),
      };
      db.coachReviews.unshift(review);
      if (db.coachReviews.length > 500) {
        db.coachReviews = db.coachReviews.slice(0, 500);
      }
      await this.writeLocalDb(db);
      return review;
    });
  }

  async listCoachReviews(userId: number, moduleId: ModuleId): Promise<StoredCoachReview[]> {
    if (this.pool) {
      const res = await this.pool.query(
        `SELECT id, user_id, module_id, submission, evaluation_json, created_at
         FROM coach_reviews
         WHERE user_id = $1 AND module_id = $2
         ORDER BY created_at DESC
         LIMIT 5`,
        [userId, moduleId]
      );
      return res.rows.map((r) => ({
        id: r.id,
        userId: r.user_id,
        moduleId: r.module_id,
        submission: r.submission,
        evaluation: r.evaluation_json,
        createdAt: new Date(r.created_at).toISOString(),
      }));
    }

    const db = await this.readLocalDb();
    return db.coachReviews
      .filter((r) => r.userId === userId && r.moduleId === moduleId)
      .slice(0, 5);
  }

  async ping(): Promise<boolean> {
    if (this.pool) {
      await this.pool.query('SELECT 1');
      return true;
    }
    await this.ensureLocalDbFile();
    return true;
  }

  async close(): Promise<void> {
    if (this.pool) {
      await this.pool.end();
      this.pool = null;
    }
  }
}

export const db = new DatabaseStore();
