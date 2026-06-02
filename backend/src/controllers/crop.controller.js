import Crop from "../models/crop.model.js";

export const addCrop = async (req, res) => {
  try {
    const { cropName, sowingDate, soilType, farmSize } = req.body;

    const crop = await Crop.create({
      userId: req.user._id,
      cropName,
      sowingDate,
      soilType,
      farmSize
    });

    res.status(201).json(crop);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getUserCrops = async (req, res) => {
  try {
    const crops = await Crop.find({ userId: req.user._id });
    res.json(crops);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
