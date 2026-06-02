import { useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import { axiosInstance } from "../lib/axios";
import { loadModel } from "../utils/modelLoader";
import { preprocessImage, getPredictions } from "../utils/imagePreprocessing";
import { DISEASE_CLASSES } from "../utils/diseaseClasses";
import { Wifi, WifiOff, Leaf, FlaskConical, ShieldCheck } from "lucide-react";
import toast from "react-hot-toast";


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

const CropScan = () => {
  const { id } = useParams();
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [modelLoaded, setModelLoaded] = useState(false);
  const [modelLoading, setModelLoading] = useState(false);

  // Monitor online/offline status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // Load model on component mount
  useEffect(() => {
    const initModel = async () => {
      try {
        setModelLoading(true);
        await loadModel();
        setModelLoaded(true);
        console.log("Model loaded successfully!");
      } catch (error) {
        console.error("Failed to load model:", error);
      } finally {
        setModelLoading(false);
      }
    };

    initModel();
  }, []);

  // Offline prediction using TensorFlow.js
  const handleOfflineScan = async () => {
    if (!file) return toast.error("Please select an image");
    if (!modelLoaded) return toast.error("Model is still loading, please wait...");

    try {
      setLoading(true);

      // Preprocess image
      const inputTensor = await preprocessImage(file);

      // Load model and get predictions
      const model = await loadModel();
      const predictions = await getPredictions(model, inputTensor);

      // Clean up tensor
      inputTensor.dispose();

      // Get the class with highest probability
      const maxIndex = predictions.indexOf(Math.max(...predictions));
      const confidence = predictions[maxIndex] * 100;
      const diseaseName = DISEASE_CLASSES[maxIndex];

      // Create image URL for display
      const imageUrl = URL.createObjectURL(file);

      setResult({
        diseaseName,
        confidence: confidence.toFixed(2),
        imageUrl,
        recommendation: PESTICIDE_MAP[diseaseName] || null,
      });
    } catch (err) {
      console.error("Offline scan failed:", err);
      toast.error("Offline scan failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Online prediction using backend API
  const handleOnlineScan = async () => {
    if (!file) return toast.error("Please select an image");

    const formData = new FormData();
    formData.append("image", file);
    formData.append("cropId", id!);

    try {
      setLoading(true);
      const res = await axiosInstance.post("/diagnosis", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setResult(res.data);
    } catch (err) {
      toast.error("Scan failed");
    } finally {
      setLoading(false);
    }
  };

  // Smart scan handler - uses online or offline based on connection
  const handleScan = async () => {
    if (isOnline) {
      await handleOnlineScan();
    } else {
      await handleOfflineScan();
    }
  };

  const recommendation = result
    ? result.recommendation || PESTICIDE_MAP[result.diseaseName]
    : null;

return (
  <div className="min-h-screen bg-[#F9FAFB] flex justify-center px-4 py-10">
    <div className="w-full max-w-2xl space-y-6">

      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[#A5D6A7] rounded-xl">
            <Leaf className="text-[#1B5E20]" size={26} />
          </div>
          <h1 className="text-2xl font-bold text-[#1B5E20]">
            Crop Leaf Scanner
          </h1>
        </div>

        <div
          className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold ${
            isOnline
              ? "bg-green-100 text-green-700"
              : "bg-yellow-100 text-yellow-700"
          }`}
        >
          {isOnline ? <Wifi size={14} /> : <WifiOff size={14} />}
          {isOnline ? "Online" : "Offline"}
        </div>
      </div>

      {/* MODEL STATUS */}
      {modelLoading && (
        <div className="bg-white shadow-sm border rounded-xl p-4 flex items-center gap-3">
          <div className="animate-spin h-5 w-5 border-2 border-[#1B5E20] border-t-transparent rounded-full"></div>
          <p className="text-sm text-[#263238]">
            Loading offline AI model...
          </p>
        </div>
      )}

      {modelLoaded && !isOnline && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-sm text-green-800 flex items-center gap-2">
          <ShieldCheck size={18} />
          Offline AI ready
        </div>
      )}

      {/* UPLOAD CARD */}
      <div className="bg-white rounded-2xl shadow-sm border p-6 space-y-4">
        <label className="block text-sm font-medium text-[#263238]">
          Upload Leaf Image
        </label>

        <input
          type="file"
          accept="image/*"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          className="w-full text-sm file:mr-4 file:py-2 file:px-4
                     file:rounded-lg file:border-0
                     file:bg-[#A5D6A7] file:text-[#1B5E20]
                     hover:file:bg-[#8bc34a]"
        />

        <button
          onClick={handleScan}
          disabled={loading || (!isOnline && !modelLoaded)}
          className={`w-full py-3 rounded-xl font-semibold text-white transition ${
            loading || (!isOnline && !modelLoaded)
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-[#4CAF50] hover:bg-[#43a047]"
          }`}
        >
          {loading ? "Analyzing..." : `Analyze Leaf ${isOnline ? "(Online)" : "(Offline)"}`}
        </button>
      </div>

      {/* RESULT CARD */}
      {result && (
        <div className="bg-white rounded-2xl shadow-md border p-6 space-y-5">

          <div className="space-y-1">
            <h2 className="text-lg font-bold text-[#1B5E20]">
              Detection Result
            </h2>
            <p className="text-sm text-gray-600">
              AI Confidence: <span className="font-semibold">{result.confidence}%</span>
            </p>
          </div>

          <img
            src={result.imageUrl}
            alt="leaf"
            className="rounded-xl w-full max-h-64 object-cover border"
          />

          <div className="bg-[#F1F8E9] rounded-xl p-4">
            <p className="text-sm text-gray-600">Detected Disease</p>
            <p className="text-lg font-bold text-[#1B5E20]">
              {result.diseaseName}
            </p>
          </div>

          {recommendation && (
            <div className="bg-white border border-green-200 rounded-xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-[#1B5E20] font-bold">
                <FlaskConical size={18} />
                Treatment Recommendation
              </div>

              <div className="grid grid-cols-2 gap-y-2 text-sm text-[#263238]">
                <span className="font-semibold">Pesticide</span>
                <span>{recommendation.pesticide}</span>

                <span className="font-semibold">Dosage</span>
                <span>{recommendation.dosage}</span>

                <span className="font-semibold">Interval</span>
                <span>{recommendation.interval}</span>
              </div>

              <div className="bg-green-50 rounded-lg p-3 text-sm text-green-900 italic">
                ⚠ {recommendation.precaution}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  </div>
);

};

export default CropScan;
