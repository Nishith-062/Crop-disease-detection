import mongoose from "mongoose";

const diagnosisSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  cropId: { type: mongoose.Schema.Types.ObjectId, ref: "Crop", required: true },
  imageUrl: { type: String, required: true },
  diseaseName: { type: String, required: true },
  confidence: { type: Number, required: true },
  scannedAt: { type: Date, default: Date.now }
});

export default mongoose.model("Diagnosis", diagnosisSchema);
