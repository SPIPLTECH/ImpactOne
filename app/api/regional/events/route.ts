import { NextRequest, NextResponse } from "next/server";
export const dynamic = "force-dynamic";
import { connectDB } from "@/lib/mongodb";
import { getSessionFromRequest, REGIONAL_VIEW_ROLES } from "@/lib/auth";
import CheckIn from "@/models/CheckIn";
import EventSubmission from "@/models/EventSubmission";
import "@/models/User";

const DISTRICTS = ["Nagpur", "Wardha", "Chandrapur", "Bhandara", "Gondiya", "Gadchiroli"];

// Read-only listing of DCU-APPROVED check-ins + event videos for any district.
// Available to DCU, MRCU and the portal logins (Regional/Zonal Coordinator, Mentor). Raw media URLs are never returned; the browser
// loads media through /api/regional/media (authenticated stream).
export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const session = getSessionFromRequest(req);
    if (!session || !REGIONAL_VIEW_ROLES.includes(session.role)) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const district = req.nextUrl.searchParams.get("district") || "";
    if (!DISTRICTS.includes(district)) {
      return NextResponse.json({ message: "Invalid district" }, { status: 400 });
    }

    const [checkins, events] = await Promise.all([
      CheckIn.find({ district, status: "approved" })
        .populate("alcUser", "fullName username alcCenterCode")
        .select("alcUser alcCenterCode instituteName photoUrl createdAt")
        .sort({ createdAt: -1 })
        .limit(1000)
        .lean(),
      EventSubmission.find({ district, status: "approved" })
        .populate("alcUser", "fullName username alcCenterCode")
        .select("alcUser alcCenterCode instituteName eventType classOfStudents specifyEvent presentCount video createdAt")
        .sort({ createdAt: -1 })
        .limit(1000)
        .lean(),
    ]);

    return NextResponse.json({
      district,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      checkins: checkins.map((c: any) => ({
        _id: c._id,
        alcUser: c.alcUser,
        alcCode: c.alcCenterCode || c.alcUser?.alcCenterCode || "",
        instituteName: c.instituteName,
        createdAt: c.createdAt,
        hasPhoto: !!c.photoUrl,
      })),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      events: events.map((e: any) => ({
        _id: e._id,
        alcUser: e.alcUser,
        alcCode: e.alcCenterCode || e.alcUser?.alcCenterCode || "",
        instituteName: e.instituteName,
        eventType: e.eventType,
        classOfStudents: e.classOfStudents,
        specifyEvent: e.specifyEvent,
        presentCount: e.presentCount,
        createdAt: e.createdAt,
        hasVideo: !!e.video?.url,
      })),
    });
  } catch (err) {
    console.error("[regional/events] failed:", err);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}
