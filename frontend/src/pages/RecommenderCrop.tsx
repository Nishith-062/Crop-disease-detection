import { useState } from "react";
import axios from "axios";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sprout,
  MapPin,
  Mountain,
  Thermometer,
  Droplets,
  CloudRain,
  FlaskConical,
  AlertTriangle,
} from "lucide-react";

const RecommenderCrop = () => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    soil_type: "",
    place: "",
    state: "",
  });

  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await axios.post(
        "https://thirsty-cometical-taylor.ngrok-free.dev/recommend-crop",
        formData,
      );
      setResult(res.data);
    } catch {
      setError(t("recommendation_error"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center px-6 py-12">
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-5xl bg-white rounded-2xl shadow-sm border border-gray-100 p-8"
      >
        {/* HEADER */}
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-[#263238] flex items-center justify-center gap-2">
            <Sprout className="text-[#1B5E20]" size={28} />
            {t("smart_crop_recommender")}
          </h1>
          <p className="text-gray-500 mt-2">{t("recommender_subtitle")}</p>
        </div>

        {/* FORM */}
        <form
          onSubmit={handleSubmit}
          className="grid md:grid-cols-3 gap-6 mb-10"
        >
          <InputField
            icon={<Mountain size={18} />}
            label={t("soil_type")}
            name="soil_type"
            value={formData.soil_type}
            placeholder={t("eg_loamy")}
            onChange={handleChange}
          />

          <InputField
            icon={<MapPin size={18} />}
            label={t("place")}
            name="place"
            value={formData.place}
            placeholder={t("eg_pune")}
            onChange={handleChange}
          />

          <InputField
            icon={<MapPin size={18} />}
            label={t("state")}
            name="state"
            value={formData.state}
            placeholder={t("eg_maharashtra")}
            onChange={handleChange}
          />

          <div className="md:col-span-3">
            <motion.button
              whileTap={{ scale: 0.97 }}
              type="submit"
              disabled={loading}
              className="w-full bg-[#4CAF50] hover:bg-[#43A047] text-white py-3 rounded-lg font-semibold transition shadow-sm disabled:opacity-60"
            >
              {loading ? t("analyzing_conditions") : t("get_recommendation")}
            </motion.button>
          </div>
        </form>

        {/* ERROR */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg mb-6 text-center flex items-center justify-center gap-2"
            >
              <AlertTriangle size={18} /> {error}
            </motion.div>
          )}
        </AnimatePresence>

        {/* RESULTS */}
        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="grid md:grid-cols-2 gap-6"
            >
              {/* Crop */}
              <Card title={t("recommended_crop")} icon={<Sprout size={20} />} color="green">
                <p className="text-2xl font-semibold text-[#263238]">
                  {result.recommended_crop}
                </p>
                <p className="mt-2 text-sm">
                  {t("disease_risk_level")}:{" "}
                  <span
                    className={`font-bold ${
                      result.risk_level === "HIGH"
                        ? "text-red-600"
                        : result.risk_level === "MEDIUM"
                        ? "text-yellow-600"
                        : "text-green-600"
                    }`}
                  >
                    {result.risk_level}
                  </span>
                </p>
              </Card>

              {/* Weather */}
              <Card title={t("weather_conditions")} icon={<CloudRain size={20} />} color="blue">
                <InfoRow icon={<Thermometer size={16} />} label={t("temperature")} value={`${result.weather.temperature}°C`} />
                <InfoRow icon={<Droplets size={16} />} label={t("humidity")} value={`${result.weather.humidity}%`} />
                <InfoRow icon={<CloudRain size={16} />} label={t("rainfall")} value={`${result.weather.rainfall} mm`} />
              </Card>

              {/* Soil */}
              <Card
                title={t("estimated_soil_nutrients")}
                icon={<FlaskConical size={20} />}
                color="yellow"
                className="md:col-span-2"
              >
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div><strong>N:</strong> {result.soil.N}</div>
                  <div><strong>P:</strong> {result.soil.P}</div>
                  <div><strong>K:</strong> {result.soil.K}</div>
                  <div><strong>pH:</strong> {result.soil.ph}</div>
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

export default RecommenderCrop;

/* ---------- Small UI Components ---------- */

const InputField = ({ icon, label, ...props }: any) => (
  <div>
    <label className="block text-sm font-medium text-[#263238] mb-1">
      {label}
    </label>
    <div className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2 focus-within:ring-2 focus-within:ring-[#A5D6A7] bg-white">
      <span className="text-gray-400">{icon}</span>
      <input
        {...props}
        required
        className="w-full outline-none text-sm"
      />
    </div>
  </div>
);

const Card = ({ title, icon, children, className = "" }: any) => (
  <div className={`bg-white border border-gray-100 rounded-xl p-5 shadow-sm ${className}`}>
    <h2 className="flex items-center gap-2 text-lg font-semibold text-[#1B5E20] mb-3">
      {icon} {title}
    </h2>
    {children}
  </div>
);

const InfoRow = ({ icon, label, value }: any) => (
  <p className="flex items-center gap-2 text-sm text-[#263238]/80">
    {icon} {label}: <span className="font-medium">{value}</span>
  </p>
);
