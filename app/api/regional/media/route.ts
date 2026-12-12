import { NextRequest, NextResponse } from "next/server";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
import { connectDB } from "@/lib/mongodb";
import { getSessionFromRequest, REGIONAL_VIEW_ROLES } from "@/lib/auth";
import CheckIn from "@/models/CheckIn";
import EventSubmission from "@/models/EventSubmission";

// Authenticated, inline-only media stream (supports Range so video can seek).
// Only serves media of APPROVED records, only to logged-in DCU / MRCU users,
// and only from Cloudinary. The real file URL is never sent to the browser.
export async function GET(req: NextRequest) {
  try {
    const session = getSessionFromRequest(req);
    if (!session || !REGIONAL_VIEW_ROLES.includes(session.role)) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const type = req.nextUrl.searchParams.get("type");
    const id = req.nextUrl.searchParams.get("id") || "";
    if (!/^[a-f\d]{24}$/i.test(id) || (type !== "checkin" && type !== "event")) {
      return new NextResponse("Bad request", { status: 400 });
    }

    await connectDB();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let url: string | undefined;
    if (type === "checkin") {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const c: any = await CheckIn.findOne({ _id: id, status: "approved" }).select("photoUrl").lean();
      url = c?.photoUrl;
    } else {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const e: any = await EventSubmission.findOne({ _id: id, status: "approved" }).select("video videos").lean();
      url = e?.video?.url || e?.videos?.[0]?.url;
    }
    if (!url) return new NextResponse("Not found", { status: 404 });

    let host = "";
    try {
      const u = new URL(url);
      if (u.protocol !== "https:") throw new Error("bad protocol");
      host = u.hostname;
    } catch {
      return new NextResponse("Bad media", { status: 400 });
    }
    if (!host.endsWith("cloudinary.com")) return new NextResponse("Bad media", { status: 400 });

    const upstreamHeaders: Record<string, string> = {};
    const range = req.headers.get("range");
    if (range) upstreamHeaders.Range = range;

    const up = await fetch(url, { headers: upstreamHeaders, cache: "no-store" });
    if (!up.ok && up.status !== 206) return new NextResponse("Unavailable", { status: 502 });

    const headers = new Headers({
      "Content-Type": up.headers.get("content-type") || (type === "event" ? "video/mp4" : "image/jpeg"),
      "Accept-Ranges": "bytes",
      "Content-Disposition": "inline",
      "Cache-Control": "private, no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
      "Cross-Origin-Resource-Policy": "same-origin",
    });
    const cl = up.headers.get("content-length");
    const cr = up.headers.get("content-range");
    if (cl) headers.set("Content-Length", cl);
    if (cr) headers.set("Content-Range", cr);

    return new NextResponse(up.body, { status: up.status, headers });
  } catch (err) {
    console.error("[regional/media] failed:", err);
    return new NextResponse("Server error", { status: 500 });
  }
}
