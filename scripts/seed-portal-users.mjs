// Creates / updates the 3 read-only Regional Championship portal logins.
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error("MONGODB_URI missing in .env.local");
  process.exit(1);
}

const UserSchema = new mongoose.Schema(
  {
    fullName: String,
    email: String,
    phone: String,
    username: { type: String, unique: true, sparse: true },
    password: String,
    role: String,
    district: String,
    status: { type: String, default: "approved" },
  },
  { timestamps: true }
);
const User = mongoose.models.User || mongoose.model("User", UserSchema);

const ACCOUNTS = [
  { fullName: "Regional Coordinator", username: "rc@mkcl.org", email: "rc@mkcl.org", role: "RegionalCoordinator", password: process.env.RC_PASSWORD || "Rc@mkcl74239pqrs%^&" },
  { fullName: "Mentor", username: "mentor@spiplsitech.com", email: "mentor@spiplsitech.com", role: "PortalMentor", password: process.env.MENTOR_PASSWORD || "MentorVE@654xyz$%" },
  { fullName: "Zonal Coordinator", username: "zc@mkcl.org", email: "zc@mkcl.org", role: "ZonalCoordinator", password: process.env.ZC_PASSWORD || "Zc@mkcl43926rst%^&" },
];

async function seed() {
  await mongoose.connect(MONGODB_URI);
  for (const acc of ACCOUNTS) {
    const hashed = await bcrypt.hash(acc.password, 10);
    const existing = await User.findOne({ username: acc.username });
    if (existing) {
      existing.password = hashed;
      existing.role = acc.role;
      existing.fullName = acc.fullName;
      existing.email = acc.email;
      existing.status = "approved";
      await existing.save();
      console.log("Updated:", acc.username);
    } else {
      await User.create({ ...acc, password: hashed, status: "approved" });
      console.log("Created:", acc.username);
    }
  }
  console.log("\n--- Portal logins (Admin Login page) ---");
  ACCOUNTS.forEach((a) => console.log(`${a.role.padEnd(20)} | ${a.username.padEnd(18)} | ${a.password}`));
  await mongoose.disconnect();
}
seed().catch((e) => { console.error(e); process.exit(1); });