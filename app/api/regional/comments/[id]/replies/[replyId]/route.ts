import { NextRequest, NextResponse } from "next/server";
export const dynamic = "force-dynamic";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import RegionalComment from "@/models/RegionalComment";
import { cleanMessage, fail, paramsOf, readBody, requireViewer } from "@/lib/regionalComments";

type Ctx = { params: { id: string; replyId: string } } | { params: Promise<{ id: string; replyId: string }> };

// Loads the comment and the reply, and checks the signed-in user wrote the reply.
async function loadOwnReply(req: NextRequest, ctx: Ctx) {
  const auth = requireViewer(req);
  if ("res" in auth) return { res: auth.res };
  const { id, replyId } = await paramsOf(ctx);
  if (!mongoose.isValidObjectId(id) || !mongoose.isValidObjectId(replyId)) return { res: fail("Response not found", 404) };
  await connectDB();
  const comment = await RegionalComment.findById(id);
  const reply = comment?.replies.id(replyId);
  if (!comment || !reply) return { res: fail("Response not found", 404) };
  if (reply.authorId !== auth.session.id) return { res: fail("You can only change your own response", 403) };
  return { comment, reply };
}

// PATCH { message } -> edit own response
export async function PATCH(req: NextRequest, ctx: Ctx) {
  try {
    const r = await loadOwnReply(req, ctx);
    if (r.res) return r.res;
    const { message, error } = cleanMessage((await readBody(req)).message);
    if (error) return fail(error, 400);
    r.reply.message = message;
    r.reply.editedAt = new Date();
    await r.comment.save();
    return NextResponse.json({ comment: r.comment.toObject() }, { status: 200 });
  } catch (e) {
    console.error("PATCH /api/regional/comments/[id]/replies/[replyId]", e);
    return fail("Could not update response", 500);
  }
}

// DELETE -> remove own response
export async function DELETE(req: NextRequest, ctx: Ctx) {
  try {
    const r = await loadOwnReply(req, ctx);
    if (r.res) return r.res;
    r.reply.deleteOne();
    await r.comment.save();
    return NextResponse.json({ comment: r.comment.toObject() }, { status: 200 });
  } catch (e) {
    console.error("DELETE /api/regional/comments/[id]/replies/[replyId]", e);
    return fail("Could not delete response", 500);
  }
}
