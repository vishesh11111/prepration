import { z } from "zod";
import { isValidDate, isValidTimeZone } from "./schedule/dates";

const date = z.string().refine(isValidDate, "Must be a valid YYYY-MM-DD date");
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Must be HH:MM (24h)");

export const credentialsSchema = z.object({
  email: z.string().email().max(200),
  password: z.string().min(10, "At least 10 characters").max(200),
});

export const settingsSchema = z.object({
  programStart: date,
  startTime: time.refine((t) => {
    const h = Number(t.slice(0, 2));
    return h >= 12 && h <= 17;
  }, "Afternoon start time between 12:00 and 17:59"),
  timezone: z.string().refine(isValidTimeZone, "Unknown IANA timezone"),
  dailyMinutes: z.number().int().min(240).max(360).refine((n) => n % 15 === 0, "Use 15-minute steps"),
  restDay: z.number().int().min(-1).max(6), // -1 = no rest day
  breakMinutes: z.number().int().min(0).max(30),
});

export const availabilitySchema = z.object({
  date,
  minutes: z.number().int().refine((n) => n === 0 || (n >= 240 && n <= 360 && n % 15 === 0), "0 (day off) or 240–360 in 15-minute steps"),
  note: z.string().max(200).default(""),
});

const str = (max = 2000) => z.string().max(max);

export const profileSchema = z.object({
  fullName: str(120).min(1),
  location: str(200),
  goal: str(500),
  headline: str(200),
  email: str(200),
  phone: str(50),
  linkedin: str(300),
  github: str(300),
  education: z.array(z.object({ degree: str(200), institution: str(200), from: str(20), to: str(20), grade: str(50) })).max(10),
  experience: z.array(z.object({ title: str(200), company: str(200), from: str(20), to: str(20), bullets: z.array(str(500)).max(15) })).max(15),
  skills: z.array(z.object({ category: str(100), items: z.array(str(100)).max(60) })).max(20),
  projects: z.array(z.object({ name: str(120), description: str(1000), tech: z.array(str(60)).max(30), evidence: str(1000) })).max(30),
  achievements: z.array(z.object({ text: str(500), evidence: str(1000) })).max(30),
  certifications: z.array(z.object({ name: str(200), issuer: str(200), evidence: str(1000) })).max(30),
  languages: z.array(z.object({ name: str(60), level: str(200), evidence: str(1000) })).max(10),
  introEn: str(6000),
  introDe: str(6000).optional(),
  rawResume: str(30000).optional(),
});

export const taskCompleteSchema = z.object({
  date,
  taskKey: z.string().min(1).max(200),
  done: z.boolean(),
  actualMinutes: z.number().int().min(0).max(600).optional(),
  notes: z.string().max(2000).optional(),
});

export const sessionSchema = z.object({
  action: z.enum(["start", "stop"]),
  kind: z.enum(["study", "break", "optional"]).default("study"),
  taskKey: z.string().max(200).optional(),
});

export const quizSubmitSchema = z.object({
  quizId: z.string().min(1).max(200),
  kind: z.enum(["topic", "weekly", "monthly", "diagnostic", "revision", "english"]),
  answers: z.record(z.string(), z.number().int().min(0).max(10)),
});

export const submissionSchema = z.object({
  exerciseId: z.string().min(1).max(100),
  code: z.string().min(1).max(50000),
  testsPassed: z.number().int().min(0).max(100),
  testsTotal: z.number().int().min(0).max(100),
  explanation: z.string().max(5000).default(""),
  selfReview: z.object({ score: z.number().int().min(0).max(100), notes: z.string().max(3000) }).optional(),
});

export const chatSchema = z.object({
  threadId: z.string().min(1).max(100),
  mode: z.enum(["lesson", "code_review", "quiz", "mock_technical", "mock_hr", "system_design", "english", "progress", "ask", "exam_doubt"]),
  message: z.string().min(1).max(20000),
  topicId: z.string().max(100).optional(),
  /** Overrides the header language for this question (e.g. "Ask about selected text" EN / हिंदी switch). */
  lang: z.enum(["en", "hi"]).optional(),
});

export const flashcardReviewSchema = z.object({
  cardId: z.string().min(1).max(100),
  deck: z.string().min(1).max(100),
  grade: z.number().int().min(0).max(5),
});

export const lessonProgressSchema = z.object({
  topicId: z.string().min(1).max(100),
  step: z.string().min(1).max(40),
  completed: z.boolean().optional(),
});

export const diagnosticSchema = z.object({
  month: z.number().int().min(1).max(10),
  answers: z.record(z.string(), z.number().int().min(0).max(10)),
  selfRatings: z.record(z.string(), z.number().int().min(0).max(5)).default({}),
});
