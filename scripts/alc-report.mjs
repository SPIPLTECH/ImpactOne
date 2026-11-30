// Usage (from project root, where package.json / .env.local live):
//   node scripts/alc-report.mjs                 -> approved events only
//   node scripts/alc-report.mjs --all           -> pending + approved + rejected
//   node scripts/alc-report.mjs --status=pending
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

// Same weights the app uses for student sessions (Combine = 3 events)
const WEIGHTS = {
  "8th Std": 1, "9th Std": 1, "10th Std": 1,
  "8th & 9th Std": 1, "9th & 10th Std": 1, "8th & 10th Std": 1,
  "Combine (8th, 9th & 10th)": 3,
  "11th Std": 1, "12th Std": 1, "Combine (11th & 12th Std)": 3,
  "Undergraduate Students": 3,
};

const HEADER = [
  "ALC Code",
  "ALC Name",
  "No. of Students Events Taken",
  "No. of Teacher Meeting Taken",
  "No. of Parents meeting Taken",
  "Total Schools Covered",
];

if (!process.env.MONGODB_URI) {
  console.error("MONGODB_URI not found. Put it in .env.local in this folder.");
  process.exit(1);
}

const alcsJson = JSON.parse(fs.readFileSync(path.join("data", "alcs.json"), "utf8"));
await mongoose.connect(process.env.MONGODB_URI);
const db = mongoose.connection.db;
const users = db.collection("users");
const events = db.collection("eventsubmissions");

for (const district of DISTRICTS) {
  // Start with every ALC of the district (so ALCs with zero events still show)
  const rows = new Map();
  for (const c of alcsJson[district] || []) {
    rows.set(c.code, { code: c.code, name: c.name, student: 0, teacher: 0, parent: 0, schools: new Map() });
  }

  // userId -> center code/name
  const userDocs = await users
    .find({ district, role: { $in: ["ALC", "Intern"] } })
    .project({ username: 1, alcCenterCode: 1, alcCenterName: 1 })
    .toArray();
  const userMap = new Map(userDocs.map((u) => [String(u._id), u]));

  const ids = userDocs.map((u) => u._id);
  const q = { $or: [{ district }, { alcUser: { $in: ids } }], eventType: { $in: ["student-session", "teacher-orientation", "parent-meeting"] } };
  if (statusFilter) q.status = statusFilter;
  const evs = await events.find(q).toArray();

  // Diagnostic: compare these numbers with your dashboard
  const diag = {};
  for (const ev of await events.find({ $or: [{ district }, { alcUser: { $in: ids } }] }).toArray()) {
    const k = `${ev.eventType} / ${ev.status}`;
    diag[k] = (diag[k] || 0) + 1;
  }
  console.log(`\n[${district}] all events in DB by type / status:`, diag);
  console.log(`[${district}] ALC users found: ${userDocs.length}`);

  for (const ev of evs) {
    const u = userMap.get(String(ev.alcUser)) || {};
    const code = u.alcCenterCode || ev.alcCenterCode || u.username || "UNKNOWN";
    if (!rows.has(code)) {
      rows.set(code, {
        code, name: u.alcCenterName || ev.alcCenterName || "-",
        student: 0, teacher: 0, parent: 0, schools: new Map(),
      });
    }
    const r = rows.get(code);
    const school = String(ev.instituteName || "").trim().toLowerCase();
    if (!r.schools.has(school)) r.schools.set(school, { s: 0, t: 0, p: 0 });
    const sc = r.schools.get(school);

    if (ev.eventType === "student-session") {
      const w = typeof ev.weight === "number" && ev.weight > 0 ? ev.weight : WEIGHTS[ev.classOfStudents] || 1;
      r.student += 1; sc.s += w;
    } else if (ev.eventType === "teacher-orientation") {
      r.teacher += 1; sc.t += 1;
    } else {
      r.parent += 1; sc.p += 1;
    }
  }

  const data = [...rows.values()]
    .map((r) => {
      let covered = 0;
      for (const sc of r.schools.values()) if (sc.s >= 3 && sc.t >= 1 && sc.p >= 1) covered++;
      return [r.code, r.name, r.student, r.teacher, r.parent, covered];
    })
    .sort((a, b) => String(a[0]).localeCompare(String(b[0])));

  data.push([
    "TOTAL", "",
    ...[2, 3, 4, 5].map((i) => data.reduce((s, r) => s + r[i], 0)),
  ]);

  const ws = XLSX.utils.aoa_to_sheet([HEADER, ...data]);
  ws["!cols"] = [{ wch: 14 }, { wch: 42 }, { wch: 28 }, { wch: 28 }, { wch: 28 }, { wch: 22 }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, district);
  const file = `${district}_ALC_Report.xlsx`;
  XLSX.writeFile(wb, file);
  console.log(`${file} created (${data.length - 1} ALCs, events counted: ${evs.length})`);
}

await mongoose.disconnect();
