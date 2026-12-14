import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDB } from "./config/db.js";
import bcrypt from "bcryptjs";
import User from "./models/User.js";
import Donor from "./models/Donor.js";
import Hospital from "./models/Hospital.js";
import { HOSPITALS } from "./data.js";
import authRoutes from "./routes/authRoutes.js";
import donorRoutes from "./routes/donorRoutes.js";
import requestRoutes from "./routes/requestRoutes.js";
import inventoryRoutes from "./routes/inventoryRoutes.js";
import donationRoutes from "./routes/donationRoutes.js";
import hospitalRoutes from "./routes/hospitalRoutes.js";
import { notFound, errorHandler } from "./middleware/error.js";

const app = express();
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "https://lifedrop-frontend-nyus.onrender.com",
  ...(process.env.CLIENT_URL || "").split(",").map(value => value.trim()).filter(Boolean)
];
app.use(cors({ origin: (origin, callback) => {
  if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
  return callback(new Error("Origin is not allowed by CORS"));
}, credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.get("/api/health", (_req, res) => res.json({ status: "ok", service: "LifeDrop API" }));
app.use("/api/auth", authRoutes);
app.use("/api/donors", donorRoutes);
app.use("/api/hospitals", hospitalRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/inventory", inventoryRoutes);
app.use("/api/donations", donationRoutes);
app.use(notFound);
app.use(errorHandler);

async function ensureSingleAdmin() {
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 8) {
    throw new Error("Set ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD (8+ characters) in backend/.env to provision the administrator.");
  }
  const email = ADMIN_EMAIL.toLowerCase().trim();
  await User.deleteMany({ email: { $ne: email } });
  let admin = await User.findOne({ email });
  if (!admin) {
    admin = await User.create({ name: ADMIN_NAME, email, password: await bcrypt.hash(ADMIN_PASSWORD, 12), role: "admin" });
  } else {
    admin.name = ADMIN_NAME;
    admin.role = "admin";
    admin.password = await bcrypt.hash(ADMIN_PASSWORD, 12);
    await admin.save();
  }
  console.log(`LifeDrop administrator ready: ${email}`);
}

async function ensureHospitalsAndMigrateDonors() {
  const hospitalByCity = {};
  for (const item of HOSPITALS) {
    const hospital = await Hospital.findOneAndUpdate({ name: item.name }, { $set: item }, { upsert: true, new: true, runValidators: true });
    hospitalByCity[item.city.toLowerCase()] = hospital;
  }
  const donors = await Donor.find({ $or: [{ hospital: { $exists: false } }, { hospital: null }] });
  for (const donor of donors) {
    const city = String(donor.city || "").toLowerCase();
    const hospital = hospitalByCity[city];
    if (!hospital) {
      console.warn(`Donor ${donor.fullName} has an unsupported city (${donor.city}). Select one of the eight hospitals in Donor Management to assign a location.`);
      continue;
    }
    donor.hospital = hospital._id;
    donor.city = hospital.city;
    donor.location = { latitude: hospital.latitude, longitude: hospital.longitude };
    await donor.save();
  }
  console.log(`Hospital directory ready: ${HOSPITALS.length} hospitals`);
}

const PORT = process.env.PORT || 5000;
connectDB().then(async () => {
  await ensureSingleAdmin();
  await ensureHospitalsAndMigrateDonors();
  app.listen(PORT, () => console.log(`LifeDrop API running on ${PORT}`));
}).catch((err) => { console.error("Database initialization failed:", err.message); process.exit(1); });
