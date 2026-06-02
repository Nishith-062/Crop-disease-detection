import { useState } from "react";
import { useAuthStore } from "../store/useAuthStore";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import {
  User,
  Mail,
  Lock,
  MapPin,
  Save,
} from "lucide-react";

const Settings = () => {
  const { updateProfile, authUser } = useAuthStore();
  const { t } = useTranslation();

  const [formData, setFormData] = useState({
    fullName: authUser?.fullName || "",
    email: authUser?.email || "",
    password: "",
    location: authUser?.location || "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile(formData);
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl bg-white rounded-2xl shadow-sm border border-gray-100 p-8"
      >
        <h1 className="text-2xl font-semibold text-[#263238] mb-8 text-center">
          {t("account_settings")}
        </h1>

        {/* Avatar Section */}
        <div className="flex flex-col items-center mb-8">
          <img
            className="w-24 h-24 rounded-full object-cover border-4 border-[#A5D6A7]"
            src="https://cdn.pixabay.com/photo/2023/02/18/11/00/icon-7797704_640.png"
            alt="Profile"
          />
          <p className="text-sm text-gray-500 mt-2">
            {t("profile_photo_coming_soon")}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <InputField
            icon={<User size={18} />}
            label={t("full_name")}
            value={formData.fullName}
            disabled
            onChange={(e: any) =>
              setFormData({ ...formData, fullName: e.target.value })
            }
          />

          <InputField
            icon={<Mail size={18} />}
            label={t("email")}
            value={formData.email}
            disabled
            onChange={(e: any) =>
              setFormData({ ...formData, email: e.target.value })
            }
          />

          <div>
            <InputField
              icon={<Lock size={18} />}
              label={t("new_password")}
              type="password"
              value={formData.password}
              onChange={(e: any) =>
                setFormData({ ...formData, password: e.target.value })
              }
            />
            <p className="text-xs text-gray-500 mt-1">
              {t("leave_blank_password")}
            </p>
          </div>

          <InputField
            icon={<MapPin size={18} />}
            label={t("location")}
            value={formData.location}
            onChange={(e: any) =>
              setFormData({ ...formData, location: e.target.value })
            }
          />

          <motion.button
            whileTap={{ scale: 0.97 }}
            type="submit"
            className="w-full bg-[#4CAF50] hover:bg-[#43A047] text-white font-medium py-3 rounded-lg transition shadow-sm flex items-center justify-center gap-2"
          >
            <Save size={18} />
            {t("update_profile")}
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
};

export default Settings;

/* ---------- Reusable Input ---------- */

const InputField = ({ icon, label, disabled = false, ...props }: any) => (
  <div>
    <label className="block text-sm font-medium text-[#263238] mb-1">
      {label}
    </label>
    <div
      className={`flex items-center gap-2 border rounded-lg px-3 py-2 bg-white ${
        disabled
          ? "border-gray-200 bg-gray-50 text-gray-400"
          : "border-gray-200 focus-within:ring-2 focus-within:ring-[#A5D6A7]"
      }`}
    >
      <span className="text-gray-400">{icon}</span>
      <input
        {...props}
        disabled={disabled}
        className="w-full outline-none text-sm bg-transparent disabled:cursor-not-allowed"
      />
    </div>
  </div>
);
