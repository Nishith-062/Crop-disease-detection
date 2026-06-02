import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { axiosInstance } from "../lib/axios";
import { useTranslation } from "react-i18next";

const PESTICIDE_MAP: Record<
  string,
  { pesticide: string; dosage: string; interval: string; precaution: string }
> = {
  // 🌶️ Pepper
  Pepper__bell___Bacterial_spot: {
    pesticide: "Copper Oxychloride",
    dosage: "2.5 g per liter of water",
    interval: "Every 7 days",
    precaution: "Avoid spraying during rain",
  },
  Pepper__bell___healthy: {
    pesticide: "No pesticide required",
    dosage: "-",
    interval: "-",
    precaution: "Crop is healthy. Maintain proper nutrition.",
  },

  // 🥔 Potato
  Potato___Early_blight: {
    pesticide: "Mancozeb",
    dosage: "2 g per liter of water",
    interval: "Every 10 days",
    precaution: "Ensure proper field drainage",
  },
  Potato___Late_blight: {
    pesticide: "Metalaxyl",
    dosage: "2 g per liter of water",
    interval: "Every 7 days",
    precaution: "Do not spray before rainfall",
  },
  Potato___healthy: {
    pesticide: "No pesticide required",
    dosage: "-",
    interval: "-",
    precaution: "Crop is healthy. Regular monitoring is sufficient.",
  },

  // 🍅 Tomato – Bacterial & Fungal
  Tomato_Bacterial_spot: {
    pesticide: "Copper Hydroxide",
    dosage: "2 g per liter of water",
    interval: "Every 7 days",
    precaution: "Avoid overhead irrigation",
  },
  Tomato_Early_blight: {
    pesticide: "Chlorothalonil",
    dosage: "2 g per liter of water",
    interval: "Every 10 days",
    precaution: "Remove infected leaves before spraying",
  },
  Tomato_Late_blight: {
    pesticide: "Metalaxyl",
    dosage: "2 g per liter of water",
    interval: "Every 7 days",
    precaution: "Do not spray before rain",
  },
  Tomato_Leaf_Mold: {
    pesticide: "Chlorothalonil",
    dosage: "2 g per liter of water",
    interval: "Every 7 days",
    precaution: "Ensure proper air circulation",
  },
  Tomato_Septoria_leaf_spot: {
    pesticide: "Mancozeb",
    dosage: "2 g per liter of water",
    interval: "Every 7 days",
    precaution: "Remove affected leaves",
  },
  Tomato_Spider_mites_Two_spotted_spider_mite: {
    pesticide: "Abamectin",
    dosage: "1 ml per liter of water",
    interval: "Every 7 days",
    precaution: "Spray on leaf undersides",
  },
  Tomato__Target_Spot: {
    pesticide: "Chlorothalonil",
    dosage: "2 g per liter of water",
    interval: "Every 10 days",
    precaution: "Avoid water stagnation",
  },

  // 🍅 Tomato – VIRAL (NO PESTICIDE)
  Tomato__Tomato_YellowLeaf__Curl_Virus: {
    pesticide: "No chemical pesticide",
    dosage: "-",
    interval: "-",
    precaution: "Remove infected plants and control whiteflies using neem oil",
  },
  Tomato__Tomato_mosaic_virus: {
    pesticide: "No chemical pesticide",
    dosage: "-",
    interval: "-",
    precaution: "Use virus-free seeds and disinfect tools regularly",
  },

  // 🍅 Healthy
  Tomato_healthy: {
    pesticide: "No pesticide required",
    dosage: "-",
    interval: "-",
    precaution: "Crop is healthy. Continue good practices.",
  },
};

const CropHistory = () => {
  const { id } = useParams();
  const [history, setHistory] = useState<any[]>([]);
  const { t } = useTranslation();

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await axiosInstance.get(`/diagnosis/${id}`);
        // Ensure the response is an array
        const data = Array.isArray(res.data) ? res.data : [];
        setHistory(data);
        console.log(res.data);
      } catch (error) {
        console.error("Failed to fetch history:", error);
        setHistory([]);
      }
    };
    fetchHistory();
  }, [id]);

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-green-700 mb-6">
        {t("scan_history")}
      </h1>

      {history.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-8 text-center">
          <p className="text-gray-500 text-lg">
            {t("upload_instruction_title")} 🌿
          </p>
          <p className="text-sm text-gray-400 mt-2">
            {t("upload_instruction_desc")}
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {history.map((item: any) => {
            const confidence = Number(item.confidence);
            const recommendation = PESTICIDE_MAP[item.diseaseName];

            let badgeColor = "bg-red-100 text-red-600";
            if (confidence > 80) badgeColor = "bg-green-100 text-green-700";
            else if (confidence > 50)
              badgeColor = "bg-yellow-100 text-yellow-700";

            return (
              <div
                key={item._id}
                className="bg-white rounded-xl shadow-sm hover:shadow-md transition p-4"
              >
                <div className="flex items-center gap-5">
                  {/* Image */}
                  <img
                    src={item.imageUrl}
                    alt="leaf"
                    className="w-24 h-24 object-cover rounded-lg border"
                  />

                  {/* Info */}
                  <div className="flex-1">
                    <h2 className="text-lg font-semibold text-gray-800">
                      {item.diseaseName}
                    </h2>

                    <div className="flex items-center gap-3 mt-2">
                      <span
                        className={`px-3 py-1 text-sm font-medium rounded-full ${badgeColor}`}
                      >
                        {confidence}% {t("confidence_label")}
                      </span>

                      <span className="text-sm text-gray-400">
                        {new Date(item.scannedAt).toLocaleDateString("en-IN")}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Recommendation */}
                {recommendation && (
                  <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-3 text-sm">
                    <h4 className="font-bold text-green-800 mb-2">
                      💊 Recommended Treatment
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-green-900">
                      <p>
                        <span className="font-semibold">Pesticide:</span>{" "}
                        {recommendation.pesticide}
                      </p>
                      <p>
                        <span className="font-semibold">Dosage:</span>{" "}
                        {recommendation.dosage}
                      </p>
                      <p>
                        <span className="font-semibold">Interval:</span>{" "}
                        {recommendation.interval}
                      </p>
                      <p>
                        <span className="font-semibold">Precaution:</span>{" "}
                        {recommendation.precaution}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default CropHistory;
