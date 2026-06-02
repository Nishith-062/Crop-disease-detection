import { useState } from "react";
import { axiosInstance } from "../../lib/axios";

interface AddCropProps {
  onCropAdded: () => void; // callback to refresh crops
}

const AddCrop = ({ onCropAdded }: AddCropProps) => {
  const [form, setForm] = useState({
    cropName: "",
    sowingDate: "",
    soilType: "",
    farmSize: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);

      await axiosInstance.post("/crops", {
        ...form,
        farmSize: Number(form.farmSize),
      });

      setForm({
        cropName: "",
        sowingDate: "",
        soilType: "",
        farmSize: "",
      });

      onCropAdded(); // refresh crop list
    } catch (err) {
      console.error("Error adding crop", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white shadow-md rounded-lg p-4 space-y-3"
    >
      <h2 className="text-lg font-semibold">Add New Crop</h2>

      <input
        type="text"
        name="cropName"
        placeholder="Crop Name"
        value={form.cropName}
        onChange={handleChange}
        required
        className="w-full border p-2 rounded"
      />

      <input
        type="date"
        name="sowingDate"
        value={form.sowingDate}
        onChange={handleChange}
        required
        className="w-full border p-2 rounded"
      />

      <input
        type="text"
        name="soilType"
        placeholder="Soil Type"
        value={form.soilType}
        onChange={handleChange}
        className="w-full border p-2 rounded"
      />

      <input
        type="number"
        name="farmSize"
        placeholder="Farm Size (acres)"
        value={form.farmSize}
        onChange={handleChange}
        className="w-full border p-2 rounded"
      />

      <button
        type="submit"
        disabled={loading}
        className="bg-green-600 text-white px-4 py-2 rounded w-full"
      >
        {loading ? "Adding..." : "Add Crop"}
      </button>
    </form>
  );
};

export default AddCrop;
