import { authed, parseBody, HttpError } from "@/lib/api";
import { RESOURCES } from "@/lib/resources";

type P = { resource: string; id: string };

const def = (name: string) => {
  const d = RESOURCES[name];
  if (!d) throw new HttpError(404, "Unknown resource");
  return d;
};

export const GET = authed<P>(async ({ userId, params }) => {
  const row = await def(params.resource).delegate().findFirst({ where: { id: params.id, userId } });
  if (!row) throw new HttpError(404, "Not found");
  return row;
});

/** Updates are always scoped by userId (prevents IDOR). */
export const PATCH = authed<P>(async ({ userId, params, req }) => {
  const d = def(params.resource);
  const data = await parseBody(req, d.update);
  const { count } = await d.delegate().updateMany({ where: { id: params.id, userId }, data });
  if (!count) throw new HttpError(404, "Not found");
  return d.delegate().findFirst({ where: { id: params.id, userId } });
});

export const DELETE = authed<P>(async ({ userId, params }) => {
  const { count } = await def(params.resource).delegate().deleteMany({ where: { id: params.id, userId } });
  if (!count) throw new HttpError(404, "Not found");
  return { ok: true };
});
