import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import cors from "cors";
import{connectDB} from "./lib/db.js"
import authRoutes from "./routes/auth.route.js";
import cropRoutes from "./routes/crop.route.js";
import diagnosisRoutes from "./routes/diagnosis.route.js";
dotenv.config();

const app = express();
const PORT = process.env.PORT;

app.use(express.json());
app.use(cookieParser());
app.use(
    cors({
    origin:["http://localhost:5173","http://localhost:5174"],
    credentials: true,
})
);

app.use("/uploads", express.static("uploads"));


app.use("/api/auth",authRoutes);
app.use("/api/crops", cropRoutes);
app.use("/api/diagnosis", diagnosisRoutes);


app.listen(PORT, () => {
    console.log("Server is running on PORT:" + PORT);
    connectDB()
});