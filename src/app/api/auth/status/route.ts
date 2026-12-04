import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { currentUserId } from "@/lib/auth";

export async function GET() {
  const [users, userId] = await Promise.all([prisma.user.count(), currentUserId()]);
  return NextResponse.json({ needsSetup: users === 0, authenticated: !!userId });
}
