import path from "node:path";
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./utils/db.js";
import { ensureDefaultAdmin } from "./utils/seedAdmin.js";
import userRouter from "./routes/user.route.js";
import companyRouter from "./routes/company.route.js";
import jobRouter from "./routes/job.route.js";
import applicationRouter from "./routes/application.route.js";
import adminRouter from "./routes/admin.route.js";

dotenv.config({});

const app = express();

app.get("/home", (_req, res) => {
  return res.status(200).json({
    message: "I am coming from backend",
    success: true,
  });
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

const corsOptions = {
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  credentials: true,
};
app.use(cors(corsOptions));

app.use("/uploads", express.static(path.resolve(process.cwd(), "uploads")));

app.use("/api/v1/user", userRouter);
app.use("/api/v1/company", companyRouter);
app.use("/api/v1/job", jobRouter);
app.use("/api/v1/application", applicationRouter);
app.use("/api/v1/admin", adminRouter);

const PORT = process.env.PORT || 8000;

app.listen(PORT, async () => {
  await connectDB();
  await ensureDefaultAdmin();
  console.log(`Server listening on port ${PORT}`);
});
