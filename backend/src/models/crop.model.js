import mongoose from "mongoose";

const cropSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  cropName: { type: String, required: true },
  sowingDate: { type: Date, required: true },
  soilType: String,
  farmSize: Number
}, { timestamps: true });

export default mongoose.model("Crop", cropSchema);
