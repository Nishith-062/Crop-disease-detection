import { LayoutDashboard, Lightbulb, Settings, Wheat } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

const LeftSidebar = () => {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col gap-5 p-2">
      {/* logo */}
      <div className="flex items-center gap-2">
        <h1 className="text-3xl font-bold">{t("app_name")}</h1>
      </div>

      {/* nav links */}
      <Link to="/home" className="flex  items-center gap-2">
        <LayoutDashboard />
        <h1>{t("dashboard")}</h1>
      </Link>

      <Link to="/my-crops" className="flex items-center gap-2">
        <Wheat />
        <h1>{t("my_crops")}</h1>
      </Link>

      <Link to="/recommender-crop" className="flex items-center gap-2">
        <Lightbulb />
        <h1>{t("recommender_crops")}</h1>
      </Link>
      <Link to="/settings" className="flex items-center gap-2">
        <Settings />
        <h1>{t("settings")}</h1>
      </Link>
    </div>
  );
};

export default LeftSidebar;
