import mongoose, { Schema, model } from "mongoose";

// Comment on one approved event video or check-in photo in District-wise Events.
// Visible to every DCU / MRCU / portal login; replies sit underneath. Only the author
// may edit or delete their own comment or reply. Author details are copied in.
const ReplySchema = new Schema(
  {
    authorId: { type: String, required: true },
    authorName: String,
    authorUsername: String,
    authorRole: String,
    message: { type: String, required: true },
    editedAt: Date,
  },
  { timestamps: true }
);

const RegionalCommentSchema = new Schema(
  {
    targetType: { type: String, enum: ["event", "checkin"], required: true },
    targetId: { type: String, required: true, index: true },
    district: { type: String, required: true, index: true },
    videoTime: { type: Number, default: null }, // seconds into the video the comment refers to
    authorId: { type: String, required: true },
    authorName: String,
    authorUsername: String,
    authorRole: String,
    message: { type: String, required: true },
    editedAt: Date,
    replies: { type: [ReplySchema], default: [] },
  },
  { timestamps: true }
);

// A dev server can keep an older cached "RegionalComment" model (without targetId), which
// would silently drop the video link on save. Rebuild it when the cached one is outdated.
if (mongoose.models.RegionalComment && !mongoose.models.RegionalComment.schema.path("targetId")) {
  mongoose.deleteModel("RegionalComment");
}

export default mongoose.models.RegionalComment || model("RegionalComment", RegionalCommentSchema);
