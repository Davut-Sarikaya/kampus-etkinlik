import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDatabase } from "./config/database.js";
import { seedEvents } from "./data/seed-events.js";
import { Event } from "./models/event-model.js";
import { User } from "./models/user-model.js";

await connectDatabase();

await Event.deleteMany({});
await User.deleteMany({});

const passwordHash = await bcrypt.hash("Seed123456!", 10);
const seedUser = await User.create({
  name: "Kampüs Admin",
  email: "admin@kampus.edu.tr",
  passwordHash,
});

const eventsWithOwner = seedEvents.map((event) => ({
  ...event,
  owner: seedUser._id,
}));

const inserted = await Event.insertMany(eventsWithOwner);
console.log(`${inserted.length} etkinlik eklendi`);

await mongoose.disconnect();