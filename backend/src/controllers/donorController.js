import Donor from "../models/Donor.js";
import Donation from "../models/Donation.js";
import Hospital from "../models/Hospital.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getDonors = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.bloodGroup) filter.bloodGroup = req.query.bloodGroup;
  if (req.query.city) filter.city = new RegExp(req.query.city, "i");
  if (req.query.available !== undefined) filter.available = req.query.available === "true";
  if (req.query.search) filter.fullName = new RegExp(req.query.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
  res.json(await Donor.find(filter).populate("hospital", "name city latitude longitude").sort({ createdAt: -1 }));
});
export const createDonor = asyncHandler(async (req, res) => {
  const { hospital: hospitalId, ...details } = req.body;
  if (!hospitalId) return res.status(400).json({ message: "Please select the donor's assigned hospital." });
  const hospital = await Hospital.findById(hospitalId);
  if (!hospital) return res.status(400).json({ message: "Selected hospital was not found. Refresh the page and try again." });
  const donor = await Donor.create({
    ...details,
    hospital: hospital._id,
    city: hospital.city,
    location: { latitude: hospital.latitude, longitude: hospital.longitude }
  });
  res.status(201).json(await donor.populate("hospital", "name city latitude longitude"));
});
export const updateDonor = asyncHandler(async (req, res) => {
  const donor = await Donor.findById(req.params.id);
  if (!donor) return res.status(404).json({ message: "Donor not found" });
  const { hospital: hospitalId, location, latitude, longitude, city, ...details } = req.body;
  if (hospitalId) {
    const hospital = await Hospital.findById(hospitalId);
    if (!hospital) return res.status(400).json({ message: "Selected hospital was not found." });
    donor.hospital = hospital._id;
    donor.city = hospital.city;
    donor.location = { latitude: hospital.latitude, longitude: hospital.longitude };
  }
  Object.assign(donor, details);
  await donor.save();
  res.json(await donor.populate("hospital", "name city latitude longitude"));
});
export const deleteDonor = asyncHandler(async (req, res) => {
  const donor = await Donor.findById(req.params.id);
  if (!donor) return res.status(404).json({ message: "Donor not found" });
  const hasHistory = await Donation.exists({ donor: donor._id });
  if (hasHistory) return res.status(409).json({ message: "This donor has donation history. Mark the donor unavailable instead of deleting the record." });
  await donor.deleteOne();
  res.json({ message: "Donor deleted" });
});
