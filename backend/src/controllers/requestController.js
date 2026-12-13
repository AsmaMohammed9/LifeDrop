import BloodRequest from "../models/BloodRequest.js";
import Inventory from "../models/Inventory.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { compatibleDonorGroups } from "../utils/blood.js";

export const getRequests = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.bloodGroup) filter.bloodGroup = req.query.bloodGroup;
  res.json(await BloodRequest.find(filter).sort({ createdAt: -1 }));
});
export const createRequest = asyncHandler(async (req, res) => {
  const { patientName, hospital, city, bloodGroup, units, neededBy } = req.body;
  if (!patientName || !hospital || !city || !bloodGroup || !units || !neededBy)
    return res.status(400).json({ message: "Please complete all required fields" });
  if (!Number.isInteger(Number(units)) || Number(units) < 1 || Number(units) > 20)
    return res.status(400).json({ message: "Units must be a whole number from 1 to 20" });
  const request = await BloodRequest.create({ ...req.body, units: Number(units), status: "Pending" });
  res.status(201).json({
    request,
    compatibleDonorGroups: compatibleDonorGroups(bloodGroup),
    message: "Blood request created"
  });
});
export const updateRequest = asyncHandler(async (req, res) => {
  const current = await BloodRequest.findById(req.params.id);
  if (!current) return res.status(404).json({ message: "Request not found" });
  const nextStatus = req.body.status ?? current.status;
  const nextGroup = req.body.bloodGroup ?? current.bloodGroup;
  const nextUnits = req.body.units === undefined ? current.units : Number(req.body.units);
  if (!Number.isInteger(nextUnits) || nextUnits < 1 || nextUnits > 20)
    return res.status(400).json({ message: "Units must be a whole number from 1 to 20" });
  if (current.status === "Fulfilled" && (nextGroup !== current.bloodGroup || nextUnits !== current.units))
    return res.status(400).json({ message: "A fulfilled request's blood group and units cannot be changed. Reopen it first." });
  // Deduct the exact requested group/units when a request becomes fulfilled.
  if (nextStatus === "Fulfilled" && current.status !== "Fulfilled") {
    const stock = await Inventory.findOne({ bloodGroup: nextGroup });
    if (!stock || stock.units < nextUnits)
      return res.status(400).json({ message: `Insufficient ${nextGroup} inventory` });
    stock.units -= nextUnits;
    stock.updatedAt = new Date();
    await stock.save();
  } else if (current.status === "Fulfilled" && nextStatus !== "Fulfilled") {
    await Inventory.findOneAndUpdate({ bloodGroup: current.bloodGroup }, { $inc: { units: current.units }, $set: { updatedAt: new Date() } });
  }
  Object.assign(current, req.body, { units: nextUnits });
  await current.save();
  res.json(current);
});
export const deleteRequest = asyncHandler(async (req, res) => {
  const request = await BloodRequest.findById(req.params.id);
  if (!request) return res.status(404).json({ message: "Request not found" });
  if (request.status === "Fulfilled") {
    await Inventory.findOneAndUpdate({ bloodGroup: request.bloodGroup },
      { $inc: { units: request.units }, $set: { updatedAt: new Date() } });
  }
  await request.deleteOne();
  res.json({ message: "Request deleted" });
});
