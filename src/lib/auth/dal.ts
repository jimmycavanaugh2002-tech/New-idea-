import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { decryptSession, readSessionCookie } from "@/lib/auth/session";

export const verifySession = cache(async () => {
  const token = await readSessionCookie();
  const session = await decryptSession(token);
  if (!session?.userId) return null;
  return { userId: session.userId };
});

export interface SafeUser {
  id: string;
  email: string;
  name: string | null;
  plan: "FREE" | "PLUS" | "LIFETIME";
  createdAt: Date;
}

const SAFE_USER_SELECT = {
  id: true,
  email: true,
  name: true,
  plan: true,
  createdAt: true,
} as const;

export const getCurrentUser = cache(async (): Promise<SafeUser | null> => {
  const session = await verifySession();
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: SAFE_USER_SELECT,
  });

  return user;
});

/** Use in protected Server Components/pages. Redirects unauthenticated visitors to /login. */
export async function requireUser(): Promise<SafeUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  return user;
}
