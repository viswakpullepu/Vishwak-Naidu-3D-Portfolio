import { Resend } from "resend";
import { z } from "zod";
import { PROFILE } from "@/data/profile";

const ContactSchema = z.object({
  fullName: z.string().trim().min(2, "Please provide your name (at least 2 characters)."),
  email: z.string().trim().email("Please enter a valid email address."),
  message: z.string().trim().min(10, "Please share a short message (at least 10 characters)."),
});

const rateLimit = new Map<string, { count: number; resetAt: number }>();

function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return req.headers.get("x-real-ip")?.trim() || "local";
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  if (rateLimit.size > 500) {
    for (const [key, val] of rateLimit) {
      if (now > val.resetAt) rateLimit.delete(key);
    }
  }
  const entry = rateLimit.get(ip);
  if (!entry || now > entry.resetAt) {
    rateLimit.set(ip, { count: 1, resetAt: now + 60_000 });
    return false;
  }
  entry.count += 1;
  return entry.count > 4;
}

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    if (checkRateLimit(ip)) {
      return Response.json(
        { error: "Too many messages sent. Please wait a minute and try again." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = ContactSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid form submission." },
        { status: 400 }
      );
    }

    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey || apiKey === "re_placeholder") {
      // Clean fallback when Resend key is not configured locally
      return Response.json({
        ok: true,
        delivered: false,
        mailtoFallback: true,
        recipient: PROFILE.email,
      });
    }

    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: "Portfolio Residence <onboarding@resend.dev>",
      to: [PROFILE.email],
      replyTo: parsed.data.email,
      subject: `Portfolio inquiry from ${parsed.data.fullName}`,
      text: `From: ${parsed.data.fullName} <${parsed.data.email}>\n\n${parsed.data.message}`,
    });

    if (error) {
      return Response.json({ error: "Email delivery service rejected the request." }, { status: 502 });
    }

    return Response.json({ ok: true, delivered: true });
  } catch {
    return Response.json({ error: "Unable to process contact request." }, { status: 500 });
  }
}
