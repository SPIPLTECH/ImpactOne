import { NextRequest, NextResponse } from "next/server";
export const dynamic = "force-dynamic";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import RegionalComment from "@/models/RegionalComment";
import { authorOf, cleanMessage, cleanVideoTime, fail, paramsOf, readBody, requireViewer } from "@/lib/regionalComments";

type Ctx = { params: { id: string } } | { params: Promise<{ id: string }> };

async function load(req: NextRequest, ctx: Ctx) {
  const auth = requireViewer(req);
  if ("res" in auth) return { res: auth.res };
  const { id } = await paramsOf(ctx);
  if (!mongoose.isValidObjectId(id)) return { res: fail("Comment not found", 404) };
  await connectDB();
  const comment = await RegionalComment.findById(id);
  if (!comment) return { res: fail("Comment not found", 404) };
  return { session: auth.session, comment };
}

// POST { message } -> add a reply under this comment (anyone)
export async function POST(req: NextRequest, ctx: Ctx) {
  try {
    const r = await load(req, ctx);
    if (r.res) return r.res;
    const { message, error } = cleanMessage((await readBody(req)).message);
    if (error) return fail(error, 400);

    r.comment.replies.push({ ...(await authorOf(r.session)), message });
    await r.comment.save();
    return NextResponse.json({ comment: r.comment.toObject() }, { status: 201 });
  } catch (e) {
    console.error("POST /api/regional/comments/[id]", e);
    return fail("Could not post response", 500);
  }
}

// PATCH { message, videoTime? } -> edit own comment
export async function PATCH(req: NextRequest, ctx: Ctx) {
  try {
    const r = await load(req, ctx);
    if (r.res) return r.res;
    if (r.comment.authorId !== r.session.id) return fail("You can only edit your own comment", 403);

    const body = await readBody(req);
    const { message, error } = cleanMessage(body.message);
    if (error) return fail(error, 400);
    if (r.comment.targetType === "event") {
      const t = cleanVideoTime(body.videoTime);
      if (t === undefined || t === null) return fail("Please add the video time, e.g. 1:25", 400);
      r.comment.videoTime = t;
    }
    r.comment.message = message;
    r.comment.editedAt = new Date();
    await r.comment.save();
    return NextResponse.json({ comment: r.comment.toObject() }, { status: 200 });
  } catch (e) {
    console.error("PATCH /api/regional/comments/[id]", e);
    return fail("Could not update comment", 500);
  }
}

// DELETE -> remove own comment (and the responses under it)
export async function DELETE(req: NextRequest, ctx: Ctx) {
  try {
    const r = await load(req, ctx);
    if (r.res) return r.res;
    if (r.comment.authorId !== r.session.id) return fail("You can only delete your own comment", 403);
    await r.comment.deleteOne();
    return NextResponse.json({ deleted: true }, { status: 200 });
  } catch (e) {
    console.error("DELETE /api/regional/comments/[id]", e);
    return fail("Could not delete comment", 500);
  }
}
