import { useEffect, useState } from "react";
import { axiosInstance } from "../lib/axios";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Cloud,
  Droplets,
  Wind,
  MapPin,
  Thermometer,
  AlertCircle,
  CheckCircle,
  AlertTriangle,
  Sprout,
  Shield,
  Wheat,
  ClipboardList,
  Scan,
  TrendingUp,
  Calendar,
  Loader2,
  Bug,
  Rat,
} from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";

interface WeatherData {
  temp: number;
  feels_like: number;
  humidity: number;
  description: string;
  icon: string;
  location: string;
  wind_speed: number;
}

interface FarmingSuggestion {
  title: string;
  description: string;
  priority: "high" | "medium" | "low";
  icon: string;
  category: "irrigation" | "protection" | "planting" | "harvesting" | "general";
}

interface RodentRisk {
  level: "high" | "medium" | "low";
  factors: string[];
  recommendations: string[];
}

interface SeasonInfo {
  name: "Rabi" | "Kharif" | "Zaid";
  description: string;
  monthRange: string;
  suitableCrops: string[];
}

const Home = () => {
  const [crops, setCrops] = useState([]);
  const [recent, setRecent] = useState([]);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [weatherError, setWeatherError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { t } = useTranslation();

  // Determine current season based on date
  const getCurrentSeason = (): SeasonInfo => {
    const now = new Date();
    const month = now.getMonth() + 1; // 1-12

    if (month >= 10 || month <= 3) {
      // October to March - Rabi
      return {
        name: "Rabi",
        description: "Winter cropping season",
        monthRange: "October - March",
        suitableCrops: ["Wheat", "Barley", "Mustard", "Chickpea", "Peas", "Lentils"],
      };
    } else if (month >= 4 && month <= 6) {
      // April to June - Zaid
      return {
        name: "Zaid",
        description: "Summer cropping season",
        monthRange: "April - June",
        suitableCrops: ["Watermelon", "Cucumber", "Muskmelon", "Bitter gourd", "Pumpkin"],
      };
    } else {
      // July to September - Kharif
      return {
        name: "Kharif",
        description: "Monsoon cropping season",
        monthRange: "July - September",
        suitableCrops: ["Rice", "Maize", "Cotton", "Sorghum", "Millet", "Soybean"],
      };
    }
  };

  // Assess rodent attack risk based on weather and season
  const assessRodentRisk = (weather: WeatherData): RodentRisk => {
    const { temp, humidity, description } = weather;
    const weatherLower = description.toLowerCase();
    const season = getCurrentSeason();
    const month = new Date().getMonth() + 1;

    const factors: string[] = [];
    let riskScore = 0;

    // Temperature factor
    if (temp >= 20 && temp <= 32) {
      factors.push("Optimal temperature for rodent activity (20-32°C)");
      riskScore += 2;
    } else if (temp > 32) {
      factors.push("High temperature may reduce rodent activity");
      riskScore -= 1;
    } else if (temp < 15) {
      factors.push("Cold weather - rodents seeking shelter");
      riskScore += 1;
    }

    // Humidity factor
    if (humidity >= 60 && humidity <= 80) {
      factors.push("Moderate to high humidity favors rodent breeding");
      riskScore += 2;
    }

    // Weather condition factor
    if (weatherLower.includes("rain")) {
      factors.push("Recent rain - rodents may seek dry storage areas");
      riskScore += 2;
    } else if (weatherLower.includes("clear") || weatherLower.includes("sun")) {
      factors.push("Clear weather - increased outdoor rodent activity");
      riskScore += 1;
    }

    // Seasonal factor
    if (season.name === "Kharif") {
      factors.push("Kharif season - peak rodent breeding period");
      riskScore += 3;
    } else if (season.name === "Rabi") {
      factors.push("Rabi season - rodents attracted to stored grains");
      riskScore += 2;
    } else {
      factors.push("Zaid season - moderate rodent activity");
      riskScore += 1;
    }

    // Post-harvest months (high risk)
    if ([10, 11, 3, 4].includes(month)) {
      factors.push("Post-harvest period - high grain storage risk");
      riskScore += 2;
    }

    // Determine risk level
    let level: "high" | "medium" | "low";
    if (riskScore >= 7) {
      level = "high";
    } else if (riskScore >= 4) {
      level = "medium";
    } else {
      level = "low";
    }

    // Generate recommendations based on risk level
    const recommendations: string[] = [];

    if (level === "high") {
      recommendations.push(
        "Implement immediate rodent control measures",
        "Set up bait stations around storage areas",
        "Seal all entry points in storage facilities",
        "Remove crop residues and hiding spots",
        "Use rodent-proof containers for grain storage",
        "Consider deploying ultrasonic repellents"
      );
    } else if (level === "medium") {
      recommendations.push(
        "Monitor for signs of rodent activity regularly",
        "Maintain clean storage areas",
        "Check and repair damaged structures",
        "Use natural predators (owls, cats) if possible",
        "Store grains in elevated platforms"
      );
    } else {
      recommendations.push(
        "Continue routine monitoring",
        "Maintain good sanitation practices",
        "Keep storage areas dry and well-ventilated"
      );
    }

    return { level, factors, recommendations };
  };

  // Generate farming suggestions based on weather conditions
  const getFarmingSuggestions = (weather: WeatherData): FarmingSuggestion[] => {
    const suggestions: FarmingSuggestion[] = [];
    const { temp, humidity, wind_speed, description } = weather;
    const weatherLower = description.toLowerCase();

    // Temperature-based suggestions
    if (temp > 35) {
      suggestions.push({
        title: "Extreme Heat Alert",
        description:
          "Increase irrigation frequency. Water crops early morning or late evening to minimize evaporation. Provide shade for sensitive plants.",
        priority: "high",
        icon: "🌡️",
        category: "irrigation",
      });
    } else if (temp > 30) {
      suggestions.push({
        title: "High Temperature",
        description:
          "Monitor soil moisture closely. Consider mulching to retain moisture and keep soil cool.",
        priority: "medium",
        icon: "☀️",
        category: "irrigation",
      });
    } else if (temp < 10) {
      suggestions.push({
        title: "Cold Weather Protection",
        description:
          "Protect sensitive crops from frost. Cover young plants overnight. Delay planting of warm-season crops.",
        priority: "high",
        icon: "❄️",
        category: "protection",
      });
    } else if (temp >= 15 && temp <= 25) {
      suggestions.push({
        title: "Ideal Growing Conditions",
        description:
          "Perfect temperature for most crops. Good time for planting and transplanting.",
        priority: "low",
        icon: "🌱",
        category: "planting",
      });
    }

    // Humidity-based suggestions
    if (humidity > 80) {
      suggestions.push({
        title: "High Humidity Warning",
        description:
          "Increased risk of fungal diseases. Ensure good air circulation. Avoid overhead watering. Monitor for signs of mildew or blight.",
        priority: "high",
        icon: "💧",
        category: "protection",
      });
    } else if (humidity < 30) {
      suggestions.push({
        title: "Low Humidity Alert",
        description:
          "Increase watering frequency. Consider misting for humidity-loving plants. Mulch to reduce moisture loss.",
        priority: "medium",
        icon: "🏜️",
        category: "irrigation",
      });
    }

    // Wind-based suggestions
    if (wind_speed > 10) {
      suggestions.push({
        title: "Strong Wind Alert",
        description:
          "Stake tall plants and young trees. Delay spraying pesticides or fertilizers. Check for wind damage after gusts subside.",
        priority: "high",
        icon: "💨",
        category: "protection",
      });
    } else if (wind_speed > 5) {
      suggestions.push({
        title: "Moderate Wind",
        description:
          "Good for natural pollination. Ensure support structures are secure.",
        priority: "low",
        icon: "🍃",
        category: "general",
      });
    }

    // Weather condition-based suggestions
    if (weatherLower.includes("rain") || weatherLower.includes("drizzle")) {
      suggestions.push({
        title: "Rainy Conditions",
        description:
          "Postpone irrigation. Avoid working wet soil to prevent compaction. Good time for indoor tasks like planning and maintenance.",
        priority: "medium",
        icon: "🌧️",
        category: "irrigation",
      });
      suggestions.push({
        title: "Post-Rain Care",
        description:
          "Check for waterlogging. Ensure proper drainage. Watch for slug and snail activity.",
        priority: "medium",
        icon: "🌊",
        category: "protection",
      });
    } else if (weatherLower.includes("clear") || weatherLower.includes("sun")) {
      suggestions.push({
        title: "Clear Weather Advantage",
        description:
          "Excellent day for harvesting, weeding, and applying treatments. Good visibility for crop inspection.",
        priority: "low",
        icon: "☀️",
        category: "harvesting",
      });
    } else if (weatherLower.includes("cloud")) {
      suggestions.push({
        title: "Cloudy Conditions",
        description:
          "Good time for transplanting as reduced sun stress. Ideal for applying foliar sprays.",
        priority: "low",
        icon: "☁️",
        category: "planting",
      });
    }

    if (weatherLower.includes("storm") || weatherLower.includes("thunder")) {
      suggestions.push({
        title: "Storm Warning",
        description:
          "Secure loose equipment and structures. Harvest mature crops if possible. Stay indoors during lightning.",
        priority: "high",
        icon: "⛈️",
        category: "protection",
      });
    }

    if (weatherLower.includes("snow")) {
      suggestions.push({
        title: "Snow Alert",
        description:
          "Protect crops with row covers. Remove snow from greenhouse roofs. Delay all outdoor activities.",
        priority: "high",
        icon: "🌨️",
        category: "protection",
      });
    }

    // General optimal conditions
    if (
      temp >= 18 &&
      temp <= 28 &&
      humidity >= 40 &&
      humidity <= 70 &&
      wind_speed < 5
    ) {
      suggestions.push({
        title: "Perfect Farming Day",
        description:
          "Ideal conditions for all farming activities. Great time for planting, pruning, and harvesting.",
        priority: "low",
        icon: "✨",
        category: "general",
      });
    }

    return suggestions;
  };

  useEffect(() => {
    fetchData();
    fetchWeather();
  }, []);

  const fetchData = async () => {
    try {
      const cropsRes = await axiosInstance.get("/crops");
      const diagRes = await axiosInstance.get("/diagnosis/recent");

      // Ensure responses are arrays
      setCrops(Array.isArray(cropsRes.data) ? cropsRes.data : []);
      setRecent(Array.isArray(diagRes.data) ? diagRes.data : []);
    } catch (error) {
      console.error("Failed to fetch data:", error);
      setCrops([]);
      setRecent([]);
    }
  };

  const fetchWeather = async () => {
    try {
      setWeatherLoading(true);
      setWeatherError(null);

      if (!navigator.geolocation) {
        throw new Error("Geolocation is not supported by your browser");
      }

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          const API_KEY =
            import.meta.env.VITE_OPENWEATHER_API_KEY || "YOUR_API_KEY_HERE";

          const response = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&units=metric&appid=${API_KEY}`
          );

          if (!response.ok) {
            throw new Error("Failed to fetch weather data");
          }

          const data = await response.json();

          setWeather({
            temp: Math.round(data.main.temp),
            feels_like: Math.round(data.main.feels_like),
            humidity: data.main.humidity,
            description: data.weather[0].description,
            icon: data.weather[0].icon,
            location: data.name,
            wind_speed: data.wind.speed,
          });
          setWeatherLoading(false);
        },
        (error) => {
          setWeatherError("Unable to retrieve your location");
          setWeatherLoading(false);
          console.error("Geolocation error:", error);
        }
      );
    } catch (error) {
      setWeatherError("Failed to fetch weather data");
      setWeatherLoading(false);
      console.error("Weather fetch error:", error);
    }
  };

  const lastDisease = recent[0];

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "irrigation":
        return <Droplets className="w-4 h-4" />;
      case "protection":
        return <Shield className="w-4 h-4" />;
      case "planting":
        return <Sprout className="w-4 h-4" />;
      case "harvesting":
        return <Wheat className="w-4 h-4" />;
      default:
        return <ClipboardList className="w-4 h-4" />;
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case "high":
        return <AlertCircle className="w-4 h-4" />;
      case "medium":
        return <AlertTriangle className="w-4 h-4" />;
      default:
        return <CheckCircle className="w-4 h-4" />;
    }
  };
 const {authUser}=useAuthStore();
  const currentSeason = getCurrentSeason();
  const rodentRisk = weather ? assessRodentRisk(weather) : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-emerald-100">
          <h1 className="text-4xl font-bold text-emerald-800 mb-2">
            {t("home")} {authUser?.fullName}!
          </h1>
          <p className="text-emerald-600">
            Monitor your farm's health and weather conditions
          </p>
        </div>


                {/* Weather Card */}
        {weatherLoading ? (
          <div className="bg-white rounded-2xl shadow-xl p-8 flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
            <span className="ml-3 text-emerald-700">Loading weather data...</span>
          </div>
        ) : weatherError ? (
          <div className="bg-red-50 border border-red-200 rounded-2xl shadow-xl p-8">
            <div className="flex items-center gap-3 text-red-700">
              <AlertCircle className="w-6 h-6" />
              <span>{weatherError}</span>
            </div>
          </div>
        ) : weather ? (
          <div className="bg-gradient-to-br from-blue-500 to-cyan-600 rounded-2xl shadow-xl p-8 text-white">
            <div className="flex items-center justify-between mb-6">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <Cloud className="w-8 h-8" />
                  <h2 className="text-3xl font-bold">Weather Conditions</h2>
                </div>
                <div className="flex items-center gap-2 text-blue-100">
                  <MapPin className="w-4 h-4" />
                  <span>{weather.location}</span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-6xl font-bold">{weather.temp}°</div>
                <div className="text-xl">C</div>
              </div>
            </div>

            <div className="capitalize text-xl mb-6">{weather.description}</div>

            <div className="grid grid-cols-3 gap-4">
              <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Thermometer className="w-5 h-5" />
                  <span className="text-sm">Feels Like</span>
                </div>
                <div className="text-2xl font-bold">{weather.feels_like}°C</div>
              </div>

              <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Droplets className="w-5 h-5" />
                  <span className="text-sm">Humidity</span>
                </div>
                <div className="text-2xl font-bold">{weather.humidity}%</div>
              </div>

              <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Wind className="w-5 h-5" />
                  <span className="text-sm">Wind</span>
                </div>
                <div className="text-2xl font-bold">{weather.wind_speed} m/s</div>
              </div>
            </div>
          </div>
        ) : null}


        {/* Season Information Card */}
        <div className="bg-gradient-to-r from-amber-500 to-orange-500 rounded-2xl shadow-xl p-6 text-white">
          <div className="flex items-center gap-3 mb-4">
            <Calendar className="w-8 h-8" />
            <div>
              <h2 className="text-2xl font-bold">Current Season: {currentSeason.name}</h2>
              <p className="text-amber-100">{currentSeason.description}</p>
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-4 mt-4">
            <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4">
              <p className="text-sm font-semibold mb-1">Duration</p>
              <p className="text-lg">{currentSeason.monthRange}</p>
            </div>
            <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4">
              <p className="text-sm font-semibold mb-1">Suitable Crops</p>
              <p className="text-sm">{currentSeason.suitableCrops.join(", ")}</p>
            </div>
          </div>
        </div>

                <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl shadow-xl p-6 border border-emerald-100">
            <div className="flex items-center gap-3 mb-3">
              <Sprout className="w-8 h-8 text-emerald-600" />
              <h3 className="text-lg font-semibold text-emerald-800">
                {t("total_crops")}
              </h3>
            </div>
            <p className="text-4xl font-bold text-emerald-700">{crops.length}</p>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-6 border border-emerald-100">
            <div className="flex items-center gap-3 mb-3">
              <Scan className="w-8 h-8 text-blue-600" />
              <h3 className="text-lg font-semibold text-emerald-800">
                {t("total_scans")}
              </h3>
            </div>
            <p className="text-4xl font-bold text-blue-700">{recent.length}</p>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-6 border border-emerald-100">
            <div className="flex items-center gap-3 mb-3">
              <AlertCircle className="w-8 h-8 text-amber-600" />
              <h3 className="text-lg font-semibold text-emerald-800">
                {t("last_detected_disease")}
              </h3>
            </div>
            <p className="text-xl font-semibold text-amber-700">
              {lastDisease ? lastDisease.diseaseName : t("no_scans_yet")}
            </p>
          </div>
        </div>


        {/* Rodent Attack Risk Assessment */}
        {weather && !weatherLoading && !weatherError && rodentRisk && (
          <div className="bg-white rounded-2xl shadow-xl p-6 border border-emerald-100">
            <div className="flex items-center gap-3 mb-4">
              <Rat className="w-8 h-8 text-emerald-700" />
              <div>
                <h2 className="text-2xl font-bold text-emerald-800">
                  Rodent Attack Risk Assessment
                </h2>
                <p className="text-emerald-600">
                  Current risk level and preventive measures
                </p>
              </div>
            </div>

            {/* Risk Level Banner */}
            <div
              className={`rounded-lg p-4 mb-6 ${
                rodentRisk.level === "high"
                  ? "bg-red-100 border-2 border-red-400"
                  : rodentRisk.level === "medium"
                  ? "bg-amber-100 border-2 border-amber-400"
                  : "bg-emerald-100 border-2 border-emerald-400"
              }`}
            >
              <div className="flex items-center gap-3">
                {rodentRisk.level === "high" ? (
                  <AlertCircle className="w-8 h-8 text-red-700" />
                ) : rodentRisk.level === "medium" ? (
                  <AlertTriangle className="w-8 h-8 text-amber-700" />
                ) : (
                  <CheckCircle className="w-8 h-8 text-emerald-700" />
                )}
                <div>
                  <h3
                    className={`text-xl font-bold ${
                      rodentRisk.level === "high"
                        ? "text-red-900"
                        : rodentRisk.level === "medium"
                        ? "text-amber-900"
                        : "text-emerald-900"
                    }`}
                  >
                    {rodentRisk.level.toUpperCase()} RISK
                  </h3>
                  <p
                    className={`text-sm ${
                      rodentRisk.level === "high"
                        ? "text-red-700"
                        : rodentRisk.level === "medium"
                        ? "text-amber-700"
                        : "text-emerald-700"
                    }`}
                  >
                    {rodentRisk.level === "high"
                      ? "Immediate action required"
                      : rodentRisk.level === "medium"
                      ? "Monitor closely and take preventive measures"
                      : "Continue routine monitoring"}
                  </p>
                </div>
              </div>
            </div>

            {/* Risk Factors */}
            <div className="mb-6">
              <h4 className="font-semibold text-lg mb-3 text-emerald-800">
                Contributing Factors:
              </h4>
              <div className="space-y-2">
                {rodentRisk.factors.map((factor, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 bg-emerald-50 p-3 rounded-lg"
                  >
                    <Bug className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <p className="text-emerald-800">{factor}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommendations */}
            <div>
              <h4 className="font-semibold text-lg mb-3 text-emerald-800">
                Recommended Actions:
              </h4>
              <div className="space-y-2">
                {rodentRisk.recommendations.map((recommendation, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 bg-blue-50 p-3 rounded-lg"
                  >
                    <Shield className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <p className="text-blue-900">{recommendation}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Farming Suggestions */}
        {weather && !weatherLoading && !weatherError && (
          <div className="bg-white rounded-2xl shadow-xl p-6 border border-emerald-100">
            <div className="flex items-center gap-3 mb-4">
              <TrendingUp className="w-8 h-8 text-emerald-700" />
              <div>
                <h2 className="text-2xl font-bold text-emerald-800">
                  Farming Insights
                </h2>
                <p className="text-emerald-600">
                  Weather-based recommendations
                </p>
              </div>
            </div>

            {(() => {
              const suggestions = getFarmingSuggestions(weather);
              return suggestions.length > 0 ? (
                <div className="space-y-4">
                  {suggestions.map((suggestion, index) => {
                    const priorityStyles = {
                      high: {
                        border: "border-l-red-400",
                        bg: "bg-white hover:bg-red-50",
                        badge: "bg-red-50 text-red-700 border-red-200",
                      },
                      medium: {
                        border: "border-l-amber-400",
                        bg: "bg-white hover:bg-amber-50",
                        badge: "bg-amber-50 text-amber-700 border-amber-200",
                      },
                      low: {
                        border: "border-l-emerald-400",
                        bg: "bg-white hover:bg-emerald-50",
                        badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
                      },
                    };

                    const style = priorityStyles[suggestion.priority];

                    return (
                      <div
                        key={index}
                        className={`border-l-4 ${style.border} ${style.bg} rounded-lg p-4 transition-colors shadow-sm`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-start gap-3 flex-1">
                            <span className="text-2xl flex-shrink-0">
                              {suggestion.icon}
                            </span>
                            <div className="flex-1">
                              <h3 className="font-semibold text-lg mb-1 flex items-center gap-2">
                                {suggestion.title}
                                {getPriorityIcon(suggestion.priority)}
                              </h3>
                              <p className="text-gray-700 mb-3">
                                {suggestion.description}
                              </p>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span
                                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border ${style.badge}`}
                                >
                                  {getCategoryIcon(suggestion.category)}
                                  {suggestion.category}
                                </span>
                                <span
                                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border ${style.badge}`}
                                >
                                  {suggestion.priority}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8 text-emerald-600">
                  <CheckCircle className="w-12 h-12 mx-auto mb-3" />
                  <p>
                    No specific alerts. Weather conditions are optimal for
                    farming.
                  </p>
                </div>
              );
            })()}
          </div>
        )}

        {/* Stats Grid */}


        {/* Quick Action */}
        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl shadow-xl p-8 text-white">
          <h2 className="text-2xl font-bold mb-2">{t("quick_action")}</h2>
          <p className="mb-6">
            Scan your crops for diseases and get instant insights
          </p>
          <button
            onClick={() => navigate("/my-crops")}
            className="bg-white text-emerald-600 hover:bg-emerald-50 transition-colors px-6 py-3 rounded-lg font-medium shadow-md flex items-center gap-2"
          >
            <Scan className="w-5 h-5" />
            {t("scan_crop")}
          </button>
        </div>

        {/* Recent Scans */}
        <div className="bg-white rounded-2xl shadow-xl p-6 border border-emerald-100">
          <h2 className="text-2xl font-bold text-emerald-800 mb-4">
            {t("recent_scans")}
          </h2>
          {recent.length > 0 ? (
            <div className="space-y-3">
              {recent.map((item: any) => (
                <div
                  key={item._id}
                  className="flex items-center justify-between p-4 bg-emerald-50 rounded-lg hover:bg-emerald-100 transition-colors"
                >
                  <div>
                    <p className="font-semibold text-emerald-800">
                      {item.cropId?.cropName ?? t("unknown_crop")}
                    </p>
                    <p className="text-sm text-emerald-600">
                      {item.diseaseName}
                    </p>
                  </div>
                  <div className="text-sm text-emerald-700">
                    {new Date(item.scannedAt).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Scan className="w-16 h-16 mx-auto mb-4 text-emerald-300" />
              <h3 className="text-xl font-semibold text-emerald-700 mb-2">
                {t("no_scans_yet")}
              </h3>
              <p className="text-emerald-600">
                Start scanning your crops to see activity here
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;