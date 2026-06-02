import Diagnosis from "../models/diagnosis.model.js";
import axios from "axios";
import FormData from "form-data";
import fs from "fs";
import cloudinary from "../lib/cloudinary.js";

export const createDiagnosis = async (req, res) => {
  try {
    const { cropId } = req.body;
    const imagePath = req.file.path;

    // Create form-data to send file
    const formData = new FormData();
    formData.append("file", fs.createReadStream(imagePath));

    const uploadResponse = await cloudinary.uploader.upload(imagePath);

    // Send image file to FastAPI
    const mlResponse = await axios.post(
      process.env.ML_API_URL+"/predict",
      formData,
      {
        headers: formData.getHeaders(),
      },
    );

    console.log(uploadResponse.secure_url);

    const { disease, confidence, recommendation } = mlResponse.data;

    const diagnosis = await Diagnosis.create({
      userId: req.user._id,
      cropId,
      imageUrl: uploadResponse.secure_url,
      diseaseName: disease,
      confidence,
    });

    res.status(201).json({ ...diagnosis.toObject(), recommendation });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Prediction failed" });
  }
};

export const getRecentDiagnoses = async (req, res) => {
  try {
    const diagnoses = await Diagnosis.find({ userId: req.user._id })
      .sort({ scannedAt: -1 })
      .limit(5)
      .populate("cropId", "cropName");

    // console.log('diagnoses', diagnoses);

    res.json(diagnoses);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getCropDiagnoses = async (req, res) => {
  try {
    const diagnoses = await Diagnosis.find({ cropId: req.params.cropId }).sort({
      scannedAt: -1,
    });
    res.json(diagnoses);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
