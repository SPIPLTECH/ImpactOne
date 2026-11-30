// Run from the project root (where package.json and .env.local live):
//   node scripts/export-approved-events.mjs                        -> all districts
//   node scripts/export-approved-events.mjs --district=Chandrapur  -> one district
// Creates: Approved_Events[_<District>].xlsx with 2 sheets:
//   "Summary"         -> approved count per category + grand total
//   "Approved Events" -> one row per approved event
import mongoose from "mongoose";
import * as XLSX from "xlsx";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });
dotenv.config();

if (!process.env.MONGODB_URI) {
  console.error("MONGODB_URI not found. Put it in .env.local in the project root.");
  process.exit(1);
}

const district = (process.argv.find((a) => a.startsWith("--district=")) || "").split("=")[1];

// Same categories and eventType values the DCU dashboard uses
const CATEGORIES = [
  ["student-session", "Student Sessions"],
  ["parent-meeting", "Parent Sessions"],
  ["teacher-orientation", "Teacher Sessions"],
  ["mom", "MOM Events"],
  ["parikshela-jata-jata", "Parikshela Jata Jata"],
  ["others", "Other Events"],
];
const LABEL = Object.fromEntries(CATEGORIES);

await mongoose.connect(process.env.MONGODB_URI);
const db = mongoose.connection.db;

const filter = { status: "approved" };
if (district) filter.district = district;

const events = await db
  .collection("eventsubmissions")
  .aggregate([
    { $match: filter },
    { $lookup: { from: "users", localField: "alcUser", foreignField: "_id", as: "u" } },
    { $sort: { district: 1, eventType: 1, createdAt: 1 } },
  ])
  .toArray();

const rows = events.map((e, i) => {
  const u = e.u?.[0] || {};
  return {
    "Sr No": i + 1,
    Category: LABEL[e.eventType] || e.eventType,
    District: e.district || "",
    "ALC Code": e.alcCenterCode || u.username || u.code || "",
    "ALC Name": e.alcCenterName || u.name || "",
    "Institute / School": e.instituteName || "",
    "Class / Session Type": e.classOfStudents || e.sessionType || "",
    "Specify (Others)": e.specifyEvent || "",
    "Present Count": e.presentCount ?? "",
    "Conducted At": e.conductedAt || "",
    "Submitted Via": e.submittedVia || "alc",
    "Submitted On": e.createdAt ? new Date(e.createdAt).toISOString().slice(0, 10) : "",
    "Video URL": e.video?.url || "",
  };
});

const counts = Object.fromEntries(CATEGORIES.map(([k]) => [k, 0]));
for (const e of events) if (e.eventType in counts) counts[e.eventType]++;

const summary = [
  ...CATEGORIES.map(([k, label]) => ({ Category: label, "Approved Total": counts[k] })),
  { Category: "GRAND TOTAL", "Approved Total": events.length },
];

const wb = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(summary), "Summary");
XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), "Approved Events");

const out = `Approved_Events${district ? "_" + district : ""}.xlsx`;
XLSX.writeFile(wb, out);

console.table(summary);
console.log(`Saved ${out}`);
await mongoose.disconnect();