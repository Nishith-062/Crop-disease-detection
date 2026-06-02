import { useState, useEffect } from "react";
import { axiosInstance } from "../lib/axios";
import AddCrop from "./MyCropComponents/AddCrop";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import {
  ScanLine,
  Plus,
  Sprout,
  Calendar,
  Hourglass,
  Mountain,
  Ruler,
  History,
} from "lucide-react";

const MyCrops = () => {
  const [crops, setCrops] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const navigate = useNavigate();
  const { t } = useTranslation();

  const fetchCrops = async () => {
    try {
      const response = await axiosInstance.get("/crops");
      setCrops(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Failed to fetch crops:", error);
      setCrops([]);
    }
  };

  useEffect(() => {
    fetchCrops();
  }, []);

  const getCropAge = (date: string) => {
    const days = Math.floor(
      (Date.now() - new Date(date).getTime()) / (1000 * 60 * 60 * 24),
    );
    return `${days} ${t("days_old")}`;
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] px-6 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <h1 className="text-3xl font-bold text-[#263238] flex items-center gap-2">
          <Sprout className="text-[#1B5E20]" size={28} />
          {t("my_crops")}
        </h1>

        <div className="flex gap-3 flex-wrap">
          <button
            onClick={() => navigate("/crop/quick-scan/scan")}
            className="flex items-center gap-2 bg-[#1B5E20] hover:opacity-90 text-white px-5 py-2.5 rounded-lg shadow-sm transition"
          >
            <ScanLine size={18} />
            Quick Scan
          </button>

          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 bg-[#4CAF50] hover:bg-[#43A047] text-white px-5 py-2.5 rounded-lg shadow-sm transition"
          >
            <Plus size={18} />
            {showForm ? t("close") : t("add_crop")}
          </button>
        </div>
      </div>

      {/* Info Banner */}
      <div className="bg-[#A5D6A7]/30 border border-[#A5D6A7] rounded-lg p-4 mb-6 text-sm text-[#263238]">
        <p className="font-medium mb-1">Leaf Scanning Guide</p>
        <p>
          Use <strong>Quick Scan</strong> for instant results, or add crops and
          scan leaves from individual crop cards.
        </p>
      </div>

      {showForm && <AddCrop onCropAdded={fetchCrops} />}

      {/* Empty State */}
      {crops.length === 0 ? (
        <div className="text-center py-16 text-gray-500">
          <Sprout size={40} className="mx-auto mb-3 text-gray-400" />
          <p className="text-lg">{t("no_crops_added")}</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {crops.map((crop: any) => (
            <div
              key={crop._id}
              className="bg-white rounded-xl p-5 shadow-sm hover:shadow-md transition border border-gray-100"
            >
              <h2 className="text-xl font-semibold text-[#1B5E20] mb-3">
                {crop.cropName}
              </h2>

              <div className="space-y-2 text-sm text-[#263238]/80">
                <p className="flex items-center gap-2">
                  <Calendar size={16} /> {t("sown")}:{" "}
                  {new Date(crop.sowingDate).toLocaleDateString("en-IN")}
                </p>

                <p className="flex items-center gap-2">
                  <Hourglass size={16} /> {t("age")}:{" "}
                  {getCropAge(crop.sowingDate)}
                </p>

                {crop.soilType && (
                  <p className="flex items-center gap-2">
                    <Mountain size={16} /> {t("soil")}: {crop.soilType}
                  </p>
                )}

                {crop.farmSize && (
                  <p className="flex items-center gap-2">
                    <Ruler size={16} /> {t("farm_size")}: {crop.farmSize} acres
                  </p>
                )}
              </div>

              <div className="flex gap-2 mt-5">
                <button
                  onClick={() => navigate(`/crop/${crop._id}/scan`)}
                  className="flex-1 bg-[#4CAF50] hover:bg-[#43A047] text-white py-2 rounded-lg text-sm font-medium transition"
                >
                  {t("scan_leaf")}
                </button>

                <button
                  onClick={() => navigate(`/crop/${crop._id}/history`)}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 rounded-lg text-sm font-medium transition flex items-center justify-center gap-1"
                >
                  <History size={16} />
                  {t("history")}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyCrops;
