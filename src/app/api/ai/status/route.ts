import { authed } from "@/lib/api";
import { aiStatus } from "@/lib/ai/provider";

export const GET = authed(async () => aiStatus());
