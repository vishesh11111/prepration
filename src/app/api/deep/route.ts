import { authed, HttpError } from "@/lib/api";
import { getDeepLesson } from "@/lib/deep";
import { TOPIC_MAP } from "@/content/curriculum";

/** GET /api/deep?topic=<id> - static deep-dive lesson (Markdown); available without any AI provider. */
export const GET = authed(async ({ req }) => {
  const id = new URL(req.url).searchParams.get("topic") ?? "";
  const t = TOPIC_MAP.get(id);
  if (!t) throw new HttpError(404, "Unknown topic");
  return { topicId: id, title: t.title, markdown: getDeepLesson(id) ?? "", markdownHi: getDeepLesson(id, "hi") ?? "" };
});
