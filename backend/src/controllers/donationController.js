import Donation from "../models/Donation.js";
import Donor from "../models/Donor.js";
import Inventory from "../models/Inventory.js";
import { BLOOD_GROUPS } from "../utils/blood.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getDonations = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.bloodGroup) filter.bloodGroup = req.query.bloodGroup;
  res.json(await Donation.find(filter).populate("donor", "fullName phone city bloodGroup").sort({ donationDate: -1, createdAt: -1 }));
});

export const createDonation = asyncHandler(async (req, res) => {
  const { donor: donorId, units, donationDate, location, notes } = req.body;
  const count = Number(units);
  if (!donorId || !Number.isInteger(count) || count < 1 || count > 5 || !location?.trim()) {
    return res.status(400).json({ message: "Choose a donor, enter 1–5 units, and provide a location." });
  }
  const donor = await Donor.findById(donorId);
  if (!donor) return res.status(404).json({ message: "Donor not found" });
  if (!BLOOD_GROUPS.includes(donor.bloodGroup)) return res.status(400).json({ message: "Invalid donor blood group" });
  const donation = await Donation.create({ donor: donor._id, bloodGroup: donor.bloodGroup, units: count, donationDate: donationDate || new Date(), location: location.trim(), notes });
  await Inventory.findOneAndUpdate(
    { bloodGroup: donor.bloodGroup },
    { $inc: { units: count }, $set: { updatedAt: new Date() }, $setOnInsert: { lowStockThreshold: 5 } },
    { upsert: true, new: true, runValidators: true }
  );
  await Donor.findByIdAndUpdate(donor._id, { lastDonationDate: donation.donationDate });
  res.status(201).json(await donation.populate("donor", "fullName phone city bloodGroup"));
});

export const deleteDonation = asyncHandler(async (req, res) => {
  const donation = await Donation.findById(req.params.id);
  if (!donation) return res.status(404).json({ message: "Donation not found" });
  const stock = await Inventory.findOne({ bloodGroup: donation.bloodGroup });
  if (stock && stock.units < donation.units) {
    return res.status(409).json({ message: "Cannot delete this record because some donated units have already been used or removed from inventory." });
  }
  if (stock) {
    stock.units -= donation.units;
    stock.updatedAt = new Date();
    await stock.save();
  }
  await donation.deleteOne();
  res.json({ message: "Donation deleted and inventory adjusted" });
});


export const updateDonation = asyncHandler(async (req, res) => {
  const donation = await Donation.findById(req.params.id);
  if (!donation) return res.status(404).json({ message: "Donation not found" });
  const nextUnits = Number(req.body.units);
  if (!Number.isInteger(nextUnits) || nextUnits < 1 || nextUnits > 5 || !req.body.location?.trim())
    return res.status(400).json({ message: "Units must be 1–5 and location is required." });
  const difference = nextUnits - donation.units;
  const stock = await Inventory.findOne({ bloodGroup: donation.bloodGroup });
  if (difference < 0 && (!stock || stock.units < Math.abs(difference)))
    return res.status(409).json({ message: "Cannot reduce this donation because those units are no longer available." });
  if (stock && difference !== 0) {
    stock.units += difference;
    stock.updatedAt = new Date();
    await stock.save();
  }
  donation.units = nextUnits;
  donation.donationDate = req.body.donationDate || donation.donationDate;
  donation.location = req.body.location.trim();
  donation.notes = req.body.notes || "";
  await donation.save();
  res.json(await donation.populate("donor", "fullName phone city bloodGroup"));
});
