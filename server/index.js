import "dotenv/config";
import mongoose from "mongoose";
import { createApp } from "./app.js";
const port = process.env.PORT || 5500;
createApp().listen(port, "0.0.0.0", () =>
  console.log("Listening on port", port),
);
async function connect() {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
  } catch {
    console.warn("Database unavailable. Retrying in 30 seconds.");
    setTimeout(connect, 30000);
  }
}
if (process.env.MONGODB_URI) connect();
