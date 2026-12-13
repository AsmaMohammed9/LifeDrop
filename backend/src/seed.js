import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import Donor from "./models/Donor.js";
import BloodRequest from "./models/BloodRequest.js";
import Inventory from "./models/Inventory.js";
import Donation from "./models/Donation.js";
import Hospital from "./models/Hospital.js";
import { HOSPITALS } from "./data.js";

await connectDB();
for (const hospital of HOSPITALS) {
  await Hospital.findOneAndUpdate({ name: hospital.name }, { $set: hospital }, { upsert: true, new: true, runValidators: true });
}
const hospitalDocs = await Hospital.find();
const byCity = Object.fromEntries(hospitalDocs.map(h => [h.city.toLowerCase(), h]));

// Seed is intentionally non-destructive: existing donor, donation, and request records are never cleared.
if (await Donor.countDocuments() === 0) {
  const demo = [
    ["Demo Donor One",25,"O+","90000001","Nizwa",true],
    ["Demo Donor Two",31,"A+","90000002","Nizwa",true],
    ["Demo Donor Three",28,"B-","90000003","Bahla",false],
    ["Demo Donor Four",35,"AB+","90000004","Izki",true],
    ["Demo Donor Five",22,"O-","90000005","Ibra",true]
  ];
  await Donor.insertMany(demo.map(([fullName,age,bloodGroup,phone,city,available]) => {
    const hospital = byCity[city.toLowerCase()];
    return { fullName, age, bloodGroup, phone, city: hospital.city, hospital: hospital._id, available,
      location: { latitude: hospital.latitude, longitude: hospital.longitude }, consentToContact: true };
  }));
}
if (await Donation.countDocuments() === 0) {
  const donors = await Donor.find().limit(5);
  if (donors.length) await Donation.insertMany(donors.map((donor, i) => ({ donor: donor._id, bloodGroup: donor.bloodGroup, units: [2,1,1,2,1][i] || 1, donationDate: new Date(Date.now() - (i + 1) * 86400000), location: `${donor.city} Hospital`, notes: "Demonstration record" })));
}
if (await BloodRequest.countDocuments() === 0) {
  await BloodRequest.insertMany([
    { patientName:"Demo Patient A", hospital:"Nizwa Hospital", city:"Nizwa", bloodGroup:"O+", units:2, urgency:"Urgent", neededBy:new Date(Date.now()+86400000) },
    { patientName:"Demo Patient B", hospital:"Bahla Hospital", city:"Bahla", bloodGroup:"A+", units:1, urgency:"Normal", neededBy:new Date(Date.now()+172800000) },
    { patientName:"Demo Patient C", hospital:"Nizwa Hospital", city:"Nizwa", bloodGroup:"B-", units:1, urgency:"Critical", neededBy:new Date(Date.now()+43200000) },
    { patientName:"Demo Patient D", hospital:"Izki Hospital", city:"Izki", bloodGroup:"AB+", units:3, urgency:"Normal", neededBy:new Date(Date.now()+259200000) },
    { patientName:"Demo Patient E", hospital:"Ibra Hospital", city:"Ibra", bloodGroup:"O-", units:1, urgency:"Urgent", neededBy:new Date(Date.now()+86400000) }
  ]);
}
for (const [i, bloodGroup] of ["A+","A-","B+","B-","AB+","AB-","O+","O-"].entries()) {
  await Inventory.findOneAndUpdate({ bloodGroup }, { $setOnInsert: { units:[12,5,8,3,7,2,15,4][i], lowStockThreshold:5 } }, { upsert:true, new:true });
}
console.log(`Seed complete. Hospitals: ${hospitalDocs.length}; donors: ${await Donor.countDocuments()}; donations: ${await Donation.countDocuments()}; requests: ${await BloodRequest.countDocuments()}; inventory groups: ${await Inventory.countDocuments()}.`);
await mongoose.disconnect();
