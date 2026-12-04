import { prisma } from "@/lib/db";
import { authed, parseBody, HttpError } from "@/lib/api";
import { submissionSchema } from "@/lib/schemas";
import { EXERCISE_MAP } from "@/content/exercises";
import { staticReview } from "@/lib/review";

export const GET = authed(async ({ userId, req }) => {
  const exerciseId = new URL(req.url).searchParams.get("exerciseId") ?? undefined;
  return prisma.submission.findMany({
    where: { userId, exerciseId }, orderBy: { createdAt: "desc" }, take: 100,
    include: { reviews: { orderBy: { createdAt: "desc" } } },
  });
});

/**
 * Stores a submission. Tests run in the student's browser sandbox (Web Worker), never on
 * the server; the server re-checks the reported counts against the exercise definition.
 */
export const POST = authed(async ({ userId, req }) => {
  const body = await parseBody(req, submissionSchema);
  const ex = EXERCISE_MAP.get(body.exerciseId);
  if (!ex) throw new HttpError(404, "Unknown exercise");
  if (body.testsTotal !== ex.tests.length || body.testsPassed > body.testsTotal) throw new HttpError(422, "Test counts do not match the exercise");
  const review = staticReview(body.code, body.testsPassed, body.testsTotal);
  return prisma.submission.create({
    data: {
      userId, exerciseId: ex.id, topicId: ex.topicId, code: body.code, testsPassed: body.testsPassed, testsTotal: body.testsTotal, explanation: body.explanation,
      reviews: {
        create: [
          { reviewer: "static", score: review.score, summary: review.summary, findings: review.findings },
          ...(body.selfReview ? [{ reviewer: "self", score: body.selfReview.score, summary: body.selfReview.notes || "Self review", findings: [] }] : []),
        ],
      },
    },
    include: { reviews: true },
  });
});
