import { useAuthStore } from "../store/useAuthStore";
import { useTranslation } from "react-i18next";
import { Menu } from "lucide-react";

interface TopBarProps {
  onMenuClick?: () => void;
}

const TopBar = ({ onMenuClick }: TopBarProps) => {
  const { logout, authUser } = useAuthStore();
  const { t, i18n } = useTranslation();

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
  };

  return (
    <div className="flex justify-between border-b border-gray-200 items-center p-2">
      {/* Mobile Menu Button */}
      <button
        onClick={onMenuClick}
        className="md:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
      >
        <Menu size={24} />
      </button>

      <div className="flex gap-2 ml-auto">
        <div className="flex rounded-md overflow-hidden border">
          <button
            onClick={() => changeLanguage("en")}
            className={`px-3 py-1 transition
              ${
                i18n.language === "en"
                  ? "bg-green-600 text-white"
                  : "bg-gray-200"
              }
            `}
          >
            EN
          </button>

          <button
            onClick={() => changeLanguage("te")}
            className={`px-3 py-1 transition
              ${
                i18n.language === "te"
                  ? "bg-green-600 text-white"
                  : "bg-gray-200"
              }
            `}
          >
            తె
          </button>
        </div>

        {authUser && (
          <button onClick={logout} className="bg-gray-200 px-2 py-1 rounded-md">
            {t("logout")}
          </button>
        )}
      </div>
    </div>
  );
};

export default TopBar;
