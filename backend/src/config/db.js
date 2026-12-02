import mongoose from "mongoose";

// Connect Express server to MongoDB
export async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error("MONGO_URI is missing in backend/.env");
  }
  await mongoose.connect(uri);
  console.log("MongoDB connected");
}