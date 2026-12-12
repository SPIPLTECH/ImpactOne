import { NextRequest, NextResponse } from "next/server";
export const dynamic = "force-dynamic";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import RegionalComment from "@/models/RegionalComment";
import CheckIn from "@/models/CheckIn";
import EventSubmission from "@/models/EventSubmission";
import { authorOf, cleanMessage, cleanVideoTime, fail, readBody, requireViewer } from "@/lib/regionalComments";

const DISTRICTS = ["Nagpur", "Wardha", "Chandrapur", "Bhandara", "Gondiya", "Gadchiroli"];

// GET ?district=Nagpur -> every comment on that district's approved videos / photos.
export async function GET(req: NextRequest) {
  try {
    const auth = requireViewer(req);
    if ("res" in auth) return auth.res;
    const district = req.nextUrl.searchParams.get("district") || "";
    if (!DISTRICTS.includes(district)) return fail("Invalid district", 400);

    await connectDB();
    const comments = await RegionalComment.find({ district, targetId: { $exists: true, $ne: "" } }).sort({ createdAt: 1 }).limit(5000).lean();
    return NextResponse.json({ comments }, { status: 200 });
  } catch (e) {
    console.error("GET /api/regional/comments", e);
    return fail("Could not load comments", 500);
  }
}

// POST { targetType: "event" | "checkin", targetId, message, videoTime? } -> new comment
export async function POST(req: NextRequest) {
  try {
    const auth = requireViewer(req);
    if ("res" in auth) return auth.res;
    const body = await readBody(req);

    const targetType = body.targetType;
    const targetId = typeof body.targetId === "string" ? body.targetId : "";
    if ((targetType !== "event" && targetType !== "checkin") || !mongoose.isValidObjectId(targetId)) {
      return fail("Invalid video or photo", 400);
    }
    const { message, error } = cleanMessage(body.message);
    if (error) return fail(error, 400);
    // Video comments must say which moment of the video they are about.
    const videoTime = targetType === "event" ? cleanVideoTime(body.videoTime) : null;
    if (videoTime === undefined || (targetType === "event" && videoTime === null)) return fail("Please add the video time, e.g. 1:25", 400);

    await connectDB();
    // Only approved records can be commented on; the district comes from the record itself.
    const Model = targetType === "event" ? EventSubmission : CheckIn;
    const target = await Model.findOne({ _id: targetId, status: "approved" }).select("district").lean<{ district?: string }>();
    if (!target || !target.district) return fail("This video or photo is not available", 404);

    const comment = await RegionalComment.create({
      ...(await authorOf(auth.session)),
      targetType,
      targetId,
      district: target.district,
      videoTime,
      message,
    });
    return NextResponse.json({ comment: comment.toObject() }, { status: 201 });
  } catch (e) {
    console.error("POST /api/regional/comments", e);
    return fail("Could not post comment", 500);
  }
}
