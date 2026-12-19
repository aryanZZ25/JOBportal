import express from "express";
import isAuthenticated, { requireRole } from "../middlewares/isAuthenticated.js";
import {
  deleteCompanyByAdmin,
  deleteJobByAdmin,
  deleteUserByAdmin,
  getAdminStats,
  getAllPlatformCompanies,
  getAllPlatformJobs,
  getAllUsers,
} from "../controllers/admin.controller.js";

const router = express.Router();

router.use(isAuthenticated, requireRole("admin"));

router.route("/stats").get(getAdminStats);
router.route("/users").get(getAllUsers);
router.route("/users/:id").delete(deleteUserByAdmin);
router.route("/jobs").get(getAllPlatformJobs);
router.route("/jobs/:id").delete(deleteJobByAdmin);
router.route("/companies").get(getAllPlatformCompanies);
router.route("/companies/:id").delete(deleteCompanyByAdmin);

export default router;
