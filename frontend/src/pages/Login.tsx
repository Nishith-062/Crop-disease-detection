import { useState } from "react";
import { Leaf, Mail, Lock, Sprout, CloudSun, BarChart3 } from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";
import { Link } from "react-router-dom";

const Login = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const { login, isLoggingIn } = useAuthStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    login(formData);
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gray-100">
      {/* LEFT SIDE — Branding */}
      <div className="md:w-1/2 bg-gradient-to-br from-green-700 to-emerald-500 text-white p-10 flex flex-col justify-center">
        <div className="max-w-md mx-auto space-y-6">
          <div className="flex items-center gap-3">
            <Leaf size={40} />
            <h1 className="text-4xl font-bold">AgroSahayak</h1>
          </div>

          <p className="text-lg text-green-100">
            AI-powered crop disease detection. Upload leaf images and get
            instant results.
          </p>

          <div className="space-y-4 mt-8">
            <Feature icon={<Sprout />} text="Detect plant diseases instantly" />
            <Feature icon={<CloudSun />} text="Works even in offline mode" />
            <Feature icon={<BarChart3 />} text="Monitor crop health trends" />
          </div>
        </div>
      </div>

      {/* RIGHT SIDE — Login Form */}
      <div className="md:w-1/2 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md bg-white shadow-xl rounded-2xl p-8">
          <h2 className="text-3xl font-bold text-gray-800 text-center">
            Welcome Back
          </h2>
          <p className="text-center text-gray-500 mb-6">
            Login to your AgroSahayak account
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <InputField
              icon={<Mail size={18} />}
              type="email"
              placeholder="Email Address"
              value={formData.email}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setFormData({ ...formData, email: e.target.value })
              }
            />

            {/* Password */}
            <InputField
              icon={<Lock size={18} />}
              type="password"
              placeholder="Password"
              value={formData.password}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setFormData({ ...formData, password: e.target.value })
              }
            />

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full bg-gradient-to-r from-green-600 to-emerald-500 text-white py-3 rounded-lg font-semibold hover:opacity-90 transition"
            >
              {isLoggingIn ? "Logging in..." : "Login"}
            </button>
          </form>

          <div className="flex items-center justify-center gap-2">
            Don't have an account?
            <Link to="/" className="text-blue-600 hover:underline">
              Sign up
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;

// 🔹 Reusable Input Component
const InputField = ({ icon, ...props }: any) => (
  <div className="flex items-center border border-gray-300 rounded-lg px-3 py-2 focus-within:ring-2 focus-within:ring-green-500">
    <div className="text-gray-400 mr-2">{icon}</div>
    <input
      {...props}
      className="w-full outline-none bg-transparent text-gray-700 placeholder-gray-400"
    />
  </div>
);

// 🔹 Feature Component
const Feature = ({ icon, text }: { icon: React.ReactNode; text: string }) => (
  <div className="flex items-center gap-3 bg-white/10 p-3 rounded-lg">
    <div className="text-white">{icon}</div>
    <p className="text-green-50 text-sm">{text}</p>
  </div>
);
