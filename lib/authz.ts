import { NextRequest } from "next/server";
import { authOptions } from "./auth";
import { getServerSession } from "next-auth";

export async function requireRole(req: NextRequest, roles: string[]) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user || !roles.includes((session.user as any).role)) {
    throw new Response("Forbidden", { status: 403 });
  }
  return session.user;
}

