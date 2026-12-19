import express from "express";
import isAuthenticated, { requireRole } from "../middlewares/isAuthenticated.js";
import {
  deleteJob,
  getAdminJobs,
  getAllJobs,
  getJobById,
  postJob,
  updateJob,
} from "../controllers/job.controller.js";

const router = express.Router();

router.route("/get").get(getAllJobs);
router.route("/get/:id").get(getJobById);
router.route("/post").post(isAuthenticated, requireRole("recruiter"), postJob);
router.route("/getadminjobs").get(isAuthenticated, requireRole("recruiter"), getAdminJobs);
router.route("/update/:id").put(isAuthenticated, requireRole("recruiter"), updateJob);
router.route("/delete/:id").delete(isAuthenticated, requireRole("recruiter"), deleteJob);

export default router;
