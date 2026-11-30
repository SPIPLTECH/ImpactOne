// Run from project root (where package.json and .env.local live):
//   node scripts/export-district-reports.mjs              -> approved events only
//   node scripts/export-district-reports.mjs --all        -> pending + approved + rejected
//   node scripts/export-district-reports.mjs --status=pending
// Creates: Nagpur_ALC_Report.xlsx and Bhandara_ALC_Report.xlsx
import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import * as XLSX from "xlsx";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });
dotenv.config();

const DISTRICTS = ["Nagpur", "Bhandara"];
const args = process.argv.slice(2);
const statusArg = (args.find((a) => a.startsWith("--status=")) || "").split("=")[1];
const statusFilter = args.includes("--all") ? null : statusArg || "approved";

// Student-session events counted per class option
const STUDENT_POINTS = {
  "Combine (8th, 9th & 10th)": 3,
  "Combine (11th & 12th Std)": 3,
  "Combine (11th & 12th)": 3,
  "Undergraduate Students": 3,
  "8th & 9th Std": 1,
  "9th & 10th Std": 1,
  "8th & 10th Std": 1,
  "8th Std": 1,
  "9th Std": 1,
  "10th Std": 1,
  "11th Std": 1,
  "11th": 1,
  "12th Std": 1,
  "12th": 1,
};

// Test/login usernames that belong to a real ALC -> merged into that ALC's row
const CODE_ALIASES = {
  testnagpur: "14210047", // Soft Polynomials (India) Pvt. Ltd., Nagpur
};

const HEADER = [
  "ALC Code",
  "ALC Name",
  "ALC District",
  "Total No. of Students Sessions Taken",
  "Total No. of Teacher Meetings Taken",
  "Total No. of Parent Meetings Taken",
  "Total No. of MOM Events",
  "Total No. of Parikshela Jata Jata Events",
  "Total No. of Other Events",
];

if (!process.env.MONGODB_URI) {
  console.error("MONGODB_URI not found. Put it in .env.local in the project root.");
  process.exit(1);
}

const alcsJson = JSON.parse(fs.readFileSync(path.join("data", "alcs.json"), "utf8"));
await mongoose.connect(process.env.MONGODB_URI);
const db = mongoose.connection.db;
const users = db.collection("users");
const events = db.collection("eventsubmissions");

for (const district of DISTRICTS) {
  // Every ALC of the district appears, even with zero events
  const rows = new Map();
  for (const c of alcsJson[district] || []) {
    rows.set(c.code, { code: c.code, name: c.name, student: 0, teacher: 0, parent: 0, mom: 0, pjj: 0, other: 0 });
  }

  // ALC users of this district + alias users (e.g. testnagpur) of ANY role/district/case
  const aliasNames = Object.keys(CODE_ALIASES).filter((n) => CODE_ALIASES[n] && (alcsJson[district] || []).some((c) => c.code === CODE_ALIASES[n]));
  const userDocs = await users
    .find({
      $or: [
        { district, role: { $in: ["ALC", "Intern"] } },
        ...aliasNames.map((n) => ({ username: { $regex: `^\\s*${n}\\s*$`, $options: "i" } })),
      ],
    })
    .project({ username: 1, alcCenterCode: 1, alcCenterName: 1 })
    .toArray();
  const userMap = new Map(userDocs.map((u) => [String(u._id), u]));
  const ids = userDocs.map((u) => u._id);
  for (const u of userDocs) {
    if (CODE_ALIASES[String(u.username || "").trim().toLowerCase()]) {
      console.log(`[${district}] alias user "${u.username}" (center code in DB: ${u.alcCenterCode}) -> ${CODE_ALIASES[String(u.username).trim().toLowerCase()]}`);
    }
  }

  const q = { $or: [{ district }, { alcUser: { $in: ids } }] };
  if (statusFilter) q.status = statusFilter;
  const evs = await events.find(q).toArray();

  for (const ev of evs) {
    const u = userMap.get(String(ev.alcUser)) || {};
    const rawCode = u.alcCenterCode || ev.alcCenterCode || u.username || "UNKNOWN";
    // alias by username first (works even if the user has some other center code saved)
    const code =
      CODE_ALIASES[String(u.username || "").trim().toLowerCase()] ||
      CODE_ALIASES[String(rawCode).trim().toLowerCase()] ||
      rawCode;
    if (!rows.has(code)) {
      rows.set(code, {
        code, name: u.alcCenterName || ev.alcCenterName || "-",
        student: 0, teacher: 0, parent: 0, mom: 0, pjj: 0, other: 0,
      });
    }
    const r = rows.get(code);

    switch (ev.eventType) {
      case "student-session":
        // class label decides the count (old records may carry a stale weight)
        r.student += STUDENT_POINTS[ev.classOfStudents] ?? (ev.weight > 0 ? ev.weight : 1);
        break;
      case "teacher-orientation": r.teacher += 1; break; // combined visit = its own record
      case "parent-meeting": r.parent += 1; break;       // combined visit = its own record
      case "mom": r.mom += 1; break;
      case "parikshela-jata-jata": r.pjj += 1; break;
      case "others": r.other += 1; break;
    }
  }

  const data = [...rows.values()]
    .sort((a, b) => String(a.code).localeCompare(String(b.code)))
    .map((r) => [r.code, r.name, district, r.student, r.teacher, r.parent, r.mom, r.pjj, r.other]);

  data.push(["TOTAL", "", "", ...[3, 4, 5, 6, 7, 8].map((i) => data.reduce((s, r) => s + r[i], 0))]);

  const ws = XLSX.utils.aoa_to_sheet([HEADER, ...data]);
  ws["!cols"] = [{ wch: 14 }, { wch: 42 }, { wch: 14 }, ...Array(6).fill({ wch: 26 })];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, district);
  const file = `${district}_ALC_Report.xlsx`;
  XLSX.writeFile(wb, file);
  console.log(`${file} created (${data.length - 1} ALCs, events counted: ${evs.length})`);
}

await mongoose.disconnect();
