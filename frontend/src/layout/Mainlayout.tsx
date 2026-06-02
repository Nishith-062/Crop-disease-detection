import { Outlet } from "react-router-dom";
import LeftSidebar from "./components/LeftSidebar";
import TopBar from "../components/TopBar";
import { useState } from "react";
import OfflineIndicator from "../components/OfflineIndicator";
import InstallPrompt from "../components/InstallPrompt";

const Mainlayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Offline Indicator */}
      <OfflineIndicator />

      {/* Install Prompt */}
      <InstallPrompt />

      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`
                fixed inset-y-0 left-0 z-50 w-64 bg-green-800 text-white shrink-0
                transform transition-transform duration-300 ease-in-out
                md:relative md:translate-x-0
                ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"}
            `}
      >
        <LeftSidebar />
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col w-full">
        <TopBar onMenuClick={() => setIsSidebarOpen(true)} />
        <div className="flex-1 bg-gray-50 text-slate-800 overflow-y-auto p-4">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default Mainlayout;
