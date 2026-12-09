import "server-only";
import { z, type ZodTypeAny } from "zod";
import { prisma } from "./db";
import { JOB_STATUSES } from "@/content/career";

/** Minimal delegate surface shared by the Prisma models used in the generic CRUD API. */
type Delegate = {
  findMany(args: unknown): Promise<unknown[]>;
  findFirst(args: unknown): Promise<unknown | null>;
  create(args: unknown): Promise<unknown>;
  updateMany(args: unknown): Promise<{ count: number }>;
  deleteMany(args: unknown): Promise<{ count: number }>;
};

type ResourceDef = { delegate: () => Delegate; create: ZodTypeAny; update: ZodTypeAny; orderBy: Record<string, "asc" | "desc">[] };

const s = (max = 5000) => z.string().max(max);

const note = z.object({
  title: s(200).min(1), body: s(400000).default(""), tags: z.array(s(40)).max(20).default([]),
  url: z.union([z.literal(""), z.string().url().max(1000)]).default(""), topicId: s(100).nullable().optional(),
  pinned: z.boolean().default(false), bookmark: z.boolean().default(false),
});
const application = z.object({
  company: s(200).min(1), role: s(200).min(1), city: s(100).default(""), language: s(50).default("English"),
  url: z.union([z.literal(""), z.string().url().max(1000)]).default(""), source: s(200).default(""),
  status: z.enum(JOB_STATUSES).default("researching"), appliedAt: s(10).default(""), nextAction: s(500).default(""),
  nextDate: s(10).default(""), contact: s(300).default(""), salary: s(200).default(""), notes: s(10000).default(""),
});
const document = z.object({ kind: z.enum(["cv_en", "cv_de", "cover_letter", "linkedin", "recruiter_message", "email"]), title: s(200).min(1), content: s(100000) });
const diagram = z.object({ title: s(200).min(1), source: s(50000), problemId: s(100).nullable().optional(), notes: s(10000).default("") });
const speaking = z.object({
  language: z.enum(["en", "de"]), kind: z.enum(["introduction", "explanation", "star", "conversation", "listening", "writing", "interview", "vocabulary", "drill"]),
  prompt: s(2000), response: s(20000), durationSec: z.number().int().min(0).max(36000).default(0),
  selfScore: z.number().int().min(0).max(100).default(0), feedback: s(10000).default(""),
});
const interview = z.object({
  kind: z.enum(["technical", "hr", "system_design", "english"]), title: s(200).min(1),
  transcript: z.array(z.object({ question: s(2000), answer: s(20000), score: z.number().int().min(0).max(100), feedback: s(5000).default("") })).max(50),
  score: z.number().int().min(0).max(100), summary: s(10000).default(""),
});
const assessment = z.object({ skillId: s(100).min(1), score: z.number().int().min(0).max(100), source: z.enum(["manual", "interview"]), evidence: s(5000).min(3, "Describe the evidence") });

const partial = (o: z.AnyZodObject) => o.partial();

export const RESOURCES: Record<string, ResourceDef> = {
  notes: { delegate: () => prisma.note as unknown as Delegate, create: note, update: partial(note), orderBy: [{ pinned: "desc" }, { updatedAt: "desc" }] },
  applications: { delegate: () => prisma.jobApplication as unknown as Delegate, create: application, update: partial(application), orderBy: [{ updatedAt: "desc" }] },
  documents: { delegate: () => prisma.careerDocument as unknown as Delegate, create: document, update: partial(document), orderBy: [{ updatedAt: "desc" }] },
  diagrams: { delegate: () => prisma.diagram as unknown as Delegate, create: diagram, update: partial(diagram), orderBy: [{ updatedAt: "desc" }] },
  speaking: { delegate: () => prisma.speakingExercise as unknown as Delegate, create: speaking, update: partial(speaking), orderBy: [{ createdAt: "desc" }] },
  interviews: { delegate: () => prisma.interviewResult as unknown as Delegate, create: interview, update: partial(interview), orderBy: [{ createdAt: "desc" }] },
  assessments: { delegate: () => prisma.skillAssessment as unknown as Delegate, create: assessment, update: partial(assessment), orderBy: [{ createdAt: "desc" }] },
};
