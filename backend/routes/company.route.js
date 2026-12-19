import express from "express";
import isAuthenticated, { requireRole } from "../middlewares/isAuthenticated.js";
import {
  getCompany,
  getCompanyById,
  registerCompany,
  updateCompany,
} from "../controllers/company.controller.js";

const router = express.Router();

router.route("/register").post(isAuthenticated, requireRole("recruiter"), registerCompany);
router.route("/get").get(isAuthenticated, requireRole("recruiter"), getCompany);
router.route("/get/:id").get(isAuthenticated, requireRole("recruiter"), getCompanyById);
router.route("/update/:id").put(isAuthenticated, requireRole("recruiter"), updateCompany);

export default router;
