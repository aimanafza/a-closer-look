import "server-only";
import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { createServiceClient } from "@/lib/supabase/service";

/**
 * Demo limits for "Ask the painting". Change them here.
 * - VISITOR: questions per painting for one browser (signed anonymous cookie).
 * - IP: questions per painting per day from one network. Looser, so a shared campus or office
 *   network is not blocked by one person, but clearing cookies over and over still hits a wall.
 * - GLOBAL: answers per day for the whole site. This is what caps the AI bill.
 */
export const ASK_LIMITS = { VISITOR: 3, IP: 15, GLOBAL: 300 } as const;

const COOKIE = "acl_vid";

function secret() {
  const s = process.env.ASK_QUOTA_SECRET;
  if (!s) throw new Error("ASK_QUOTA_SECRET is not set");
  return s;
}

function sign(value: string) {
  return createHmac("sha256", secret()).update(value).digest("base64url");
}

function hash(kind: string, value: string) {
  return createHmac("sha256", secret()).update(`${kind}:${value}`).digest("hex");
}

/** Reads the signed visitor id, or creates one. Must be called from a route handler or server action. */
async function visitorId(): Promise<string> {
  const jar = await cookies();
  const raw = jar.get(COOKIE)?.value;
  if (raw) {
    const [id, sig] = raw.split(".");
    if (id && sig) {
      const expected = Buffer.from(sign(id));
      const given = Buffer.from(sig);
      if (expected.length === given.length && timingSafeEqual(expected, given)) return id;
    }
  }
  const id = randomUUID();
  jar.set(COOKIE, `${id}.${sign(id)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  return id;
}

async function clientIp(): Promise<string> {
  const h = await headers();
  // Vercel sets x-forwarded-for; the first entry is the client.
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}

export type QuotaKeys = { visitorHash: string; ipHash: string; artworkId: string };

export type QuotaResult =
  | { allowed: true; keys: QuotaKeys; remaining: number }
  | { allowed: false; reason: "visitor" | "ip" | "global"; remaining: number };

/** Reserve one question. Call refundAskQuota(keys) if no answer ends up being delivered. */
export async function consumeAskQuota(artworkId: string): Promise<QuotaResult> {
  const keys: QuotaKeys = {
    visitorHash: hash("visitor", await visitorId()),
    ipHash: hash("ip", await clientIp()),
    artworkId,
  };
  const { data, error } = await createServiceClient()
    .rpc("consume_ask_quota", {
      p_visitor_hash: keys.visitorHash,
      p_ip_hash: keys.ipHash,
      p_artwork_id: artworkId,
      p_visitor_limit: ASK_LIMITS.VISITOR,
      p_ip_limit: ASK_LIMITS.IP,
      p_global_limit: ASK_LIMITS.GLOBAL,
    })
    .single<{ allowed: boolean; reason: string | null; visitor_used: number | null }>();
  if (error) throw error;

  const used = data.visitor_used ?? 0;
  const remaining = Math.max(0, ASK_LIMITS.VISITOR - used);
  if (data.allowed) return { allowed: true, keys, remaining };
  return { allowed: false, reason: (data.reason as "visitor" | "ip" | "global") ?? "global", remaining };
}

export async function refundAskQuota(keys: QuotaKeys) {
  await createServiceClient().rpc("refund_ask_quota", {
    p_visitor_hash: keys.visitorHash,
    p_ip_hash: keys.ipHash,
    p_artwork_id: keys.artworkId,
  });
}

/** Learner-facing copy for each limit (design.md section 10 voice, no guilt). */
export const QUOTA_MESSAGES = {
  visitor: "You have asked your three questions about this painting. Try another painting, or keep looking.",
  ip: "This network has asked a lot of questions today. Please try again tomorrow.",
  global: "The demo has reached today's limit for questions. Please come back tomorrow.",
} as const;
