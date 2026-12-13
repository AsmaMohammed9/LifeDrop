import mongoose from "mongoose";
import { BLOOD_GROUPS } from "../utils/blood.js";

const donationSchema = new mongoose.Schema({
  donor: { type: mongoose.Schema.Types.ObjectId, ref: "Donor", required: true },
  bloodGroup: { type: String, required: true, enum: BLOOD_GROUPS },
  units: { type: Number, required: true, min: 1, max: 5 },
  donationDate: { type: Date, required: true, default: Date.now },
  location: { type: String, required: true, trim: true, maxlength: 120 },
  notes: { type: String, trim: true, maxlength: 500, default: "" }
}, { timestamps: true });

export default mongoose.model("Donation", donationSchema);
