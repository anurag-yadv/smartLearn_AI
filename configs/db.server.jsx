import "server-only";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { CourseList, Chapters } from "./schema";

let dbInstance = null;
let sqlInstance = null;
let schemaReadyPromise = null;

function getSql() {
  if (sqlInstance) return sqlInstance;

  let dbUrl = process.env.DATABASE_URL || process.env.NEXT_PUBLIC_DATABASE_URL;
  if (!dbUrl) {
    throw new Error("DATABASE_URL is not set in environment variables");
  }

  dbUrl = dbUrl.replace(/^["']|["']$/g, "");
  sqlInstance = neon(dbUrl);
  return sqlInstance;
}

export function getDb() {
  if (dbInstance) return dbInstance;

  const sql = getSql();
  dbInstance = drizzle(sql);
  return dbInstance;
}

/**
 * Idempotently ensure all Drizzle tables exist in PostgreSQL (safe per cold start).
 */
export async function ensureDatabaseSchema() {
  if (schemaReadyPromise) return schemaReadyPromise;

  const sql = getSql();
  schemaReadyPromise = (async () => {
    await sql`
      CREATE TABLE IF NOT EXISTS course_list (
        id SERIAL PRIMARY KEY,
        "courseId" VARCHAR NOT NULL,
        name VARCHAR NOT NULL,
        category VARCHAR NOT NULL,
        level VARCHAR NOT NULL,
        "includeVideo" VARCHAR NOT NULL DEFAULT 'Yes',
        "courseOutput" TEXT NOT NULL,
        "createdBy" VARCHAR NOT NULL,
        "userName" VARCHAR NOT NULL,
        "userProfileImage" VARCHAR NOT NULL,
        "courseBanner" VARCHAR DEFAULT 'https://images.unsplash.com/photo-1529070538774-1843cb3265df?auto=format&fit=crop&w=1200&q=80',
        publish BOOLEAN DEFAULT false,
        duration VARCHAR NOT NULL DEFAULT '1 Hour',
        "noOfChapters" VARCHAR NOT NULL DEFAULT '0'
      )
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS chapters (
        id SERIAL PRIMARY KEY,
        "courseId" VARCHAR NOT NULL,
        content JSON NOT NULL,
        "userName" VARCHAR NOT NULL,
        "videoId" VARCHAR DEFAULT NULL,
        "chapterIndex" INTEGER DEFAULT 0
      )
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS user_progress (
        id SERIAL PRIMARY KEY,
        "userId" VARCHAR NOT NULL,
        "userEmail" VARCHAR,
        "courseId" VARCHAR NOT NULL,
        "chapterIndex" INTEGER NOT NULL,
        completed BOOLEAN NOT NULL DEFAULT true,
        "timeSpentSeconds" INTEGER NOT NULL DEFAULT 0,
        "completedAt" TIMESTAMP NOT NULL DEFAULT NOW(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS quiz_attempts (
        id SERIAL PRIMARY KEY,
        "userId" VARCHAR NOT NULL,
        "courseId" VARCHAR,
        "chapterIndex" INTEGER,
        topic VARCHAR NOT NULL,
        difficulty VARCHAR NOT NULL DEFAULT 'Beginner',
        score INTEGER NOT NULL,
        "totalQuestions" INTEGER NOT NULL,
        "weakTopics" JSON,
        answers JSON,
        "createdAt" TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS tutor_conversations (
        id SERIAL PRIMARY KEY,
        "userId" VARCHAR NOT NULL,
        "courseId" VARCHAR NOT NULL,
        "chapterIndex" INTEGER NOT NULL DEFAULT 0,
        role VARCHAR NOT NULL,
        message TEXT NOT NULL,
        sources JSON,
        "createdAt" TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS study_artifacts (
        id SERIAL PRIMARY KEY,
        "userId" VARCHAR NOT NULL,
        "courseId" VARCHAR NOT NULL,
        "chapterIndex" INTEGER NOT NULL DEFAULT 0,
        type VARCHAR NOT NULL,
        title VARCHAR,
        content TEXT NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS user_preferences (
        id SERIAL PRIMARY KEY,
        "userId" VARCHAR NOT NULL UNIQUE,
        "learningGoal" TEXT,
        "preferredLevel" VARCHAR DEFAULT 'Beginner',
        "dailyGoalMinutes" INTEGER DEFAULT 30,
        "currentStreak" INTEGER DEFAULT 0,
        "lastActiveDate" VARCHAR,
        "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS course_chunks (
        id SERIAL PRIMARY KEY,
        "courseId" VARCHAR NOT NULL,
        "chapterIndex" INTEGER NOT NULL DEFAULT 0,
        "chapterTitle" VARCHAR NOT NULL,
        "sectionTitle" VARCHAR,
        "chunkIndex" INTEGER NOT NULL DEFAULT 0,
        content TEXT NOT NULL,
        keywords TEXT,
        "createdAt" TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `;
  })().catch((err) => {
    schemaReadyPromise = null;
    throw err;
  });

  return schemaReadyPromise;
}

// Lazy proxy so Next.js build-time page data collection never crashes when env vars are absent
export const db = new Proxy(
  {},
  {
    get(_target, prop) {
      const instance = getDb();
      const value = instance[prop];
      return typeof value === "function" ? value.bind(instance) : value;
    },
  }
);

// Insert course with fallback banner
export async function insertCourse(values) {
  if (!values.courseBanner) {
    values.courseBanner =
      "https://images.unsplash.com/photo-1529070538774-1843cb3265df?auto=format&fit=crop&w=1200&q=80";
  }

  const [course] = await getDb()
    .insert(CourseList)
    .values(values)
    .returning({
      id: CourseList.id,
      courseId: CourseList.courseId,
      name: CourseList.name,
    });
  return course;
}

// Insert chapter
export async function insertChapter(courseId, chapterData) {
  const [chapter] = await getDb()
    .insert(Chapters)
    .values({ courseId, ...chapterData })
    .returning({
      id: Chapters.id,
      courseId: Chapters.courseId,
    });
  return chapter;
}
