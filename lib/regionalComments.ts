import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest, REGIONAL_VIEW_ROLES, type SessionPayload } from "@/lib/auth";
import User from "@/models/User";

export const MAX_COMMENT = 2000;
const MAX_VIDEO_TIME = 24 * 60 * 60;

const ROLE_LABEL: Record<string, string> = {
  MRCU: "MRCU",
  RegionalCoordinator: "Regional Coordinator",
  ZonalCoordinator: "Zonal Coordinator",
  PortalMentor: "Mentor",
  SuperAdmin: "Admin",
};

// Signed-in DCU / MRCU / portal user, or a 401 response.
export function requireViewer(req: NextRequest): { session: SessionPayload } | { res: NextResponse } {
  const session = getSessionFromRequest(req);
  if (!session || !session.id || !REGIONAL_VIEW_ROLES.includes(session.role)) {
    return { res: NextResponse.json({ message: "Unauthorized" }, { status: 401 }) };
  }
  return { session };
}

export const fail = (message: string, status: number) => NextResponse.json({ message }, { status });

// Who wrote it, e.g. "Nagpur DCU", "MRCU", "Regional Coordinator".
export async function authorOf(session: SessionPayload) {
  let label = ROLE_LABEL[session.role] || session.role;
  if (session.role === "DCU") {
    let district = session.district || "";
    if (!district && mongoose.isValidObjectId(session.id)) {
      const u = await User.findById(session.id).select("district").lean<{ district?: string }>();
      district = u?.district || "";
    }
    label = district ? `${district} DCU` : "DCU";
  }
  return { authorId: session.id, authorName: label, authorUsername: session.username, authorRole: session.role };
}

export function cleanMessage(v: unknown): { message: string; error?: undefined } | { error: string; message?: undefined } {
  const m = typeof v === "string" ? v.trim() : "";
  if (!m) return { error: "Please write something first." };
  if (m.length > MAX_COMMENT) return { error: `Please keep it under ${MAX_COMMENT} characters.` };
  return { message: m };
}

// Seconds into the video, or null when not given. undefined = invalid.
export function cleanVideoTime(v: unknown): number | null | undefined {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0 || n > MAX_VIDEO_TIME) return undefined;
  return Math.floor(n);
}

export async function readBody(req: NextRequest): Promise<Record<string, unknown>> {
  const b = await req.json().catch(() => null);
  return b && typeof b === "object" ? (b as Record<string, unknown>) : {};
}

export async function paramsOf<T>(ctx: { params: T } | { params: Promise<T> }): Promise<T> {
  return await ctx.params;
}
