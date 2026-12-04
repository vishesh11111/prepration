import { authed, parseBody, HttpError } from "@/lib/api";
import { RESOURCES } from "@/lib/resources";

const def = (name: string) => {
  const d = RESOURCES[name];
  if (!d) throw new HttpError(404, "Unknown resource");
  return d;
};

export const GET = authed<{ resource: string }>(async ({ userId, params }) => {
  const d = def(params.resource);
  return d.delegate().findMany({ where: { userId }, orderBy: d.orderBy, take: 500 });
});

export const POST = authed<{ resource: string }>(async ({ userId, params, req }) => {
  const d = def(params.resource);
  const data = await parseBody(req, d.create);
  return d.delegate().create({ data: { ...(data as object), userId } });
});
