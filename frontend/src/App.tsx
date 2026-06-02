import { Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Signin from "./pages/Signin";
import Login from "./pages/Login";
import Home from "./pages/Home";
import { useEffect } from "react";
import { useAuthStore } from "./store/useAuthStore";
import Mainlayout from "./layout/Mainlayout";
import { Loader } from "lucide-react";
import CropScan from "./pages/CropScan";
import MyCrops from "./pages/MyCrops";
import Settings from "./pages/Settings";
import CropHistory from "./pages/CropHistory";
import RecommenderCrop from "./pages/RecommenderCrop";
function App() {
  const { checkAuth, authUser, isCheckingAuth } = useAuthStore();
  useEffect(() => {
    checkAuth();
  }, []);

  // console.log(authUser);

  // Only show loading spinner while actively checking auth
  if (isCheckingAuth && !authUser)
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader className="size-10 text-green-600 animate-spin" />
      </div>
    );
  console.log(authUser);

  return (
    <>
      <Routes>
        <Route
          path="/"
          element={authUser ? <Navigate to="/home" /> : <Signin />}
        />
        <Route
          path="/login"
          element={authUser ? <Navigate to="/home" /> : <Login />}
        />

        <Route element={authUser ? <Mainlayout /> : <Navigate to="/login" />}>
          <Route path="/crop/:id/scan" element={<CropScan />} />
          <Route path="/crop/:id/history" element={<CropHistory />} />
          <Route path="/recommender-crop" element={<RecommenderCrop />} />
          <Route path="/home" element={<Home />} />
          <Route path="/crop-scan" element={<CropScan />} />
          <Route path="/my-crops" element={<MyCrops />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Routes>
      <Toaster />
    </>
  );
}

export default App;
