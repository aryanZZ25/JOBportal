import express from "express";
import isAuthenticated, { requireRole } from "../middlewares/isAuthenticated.js";
import {
  applyJob,
  getApplicants,
  getAppliedJobs,
  updateStatus,
  withdrawApplication,
} from "../controllers/application.controller.js";

const router = express.Router();

router
  .route("/apply/:id")
  .get(isAuthenticated, requireRole("student"), applyJob)
  .post(isAuthenticated, requireRole("student"), applyJob);
router.route("/get").get(isAuthenticated, requireRole("student"), getAppliedJobs);
router.route("/:id").delete(isAuthenticated, requireRole("student"), withdrawApplication);
router.route("/:id/applicants").get(isAuthenticated, requireRole("recruiter"), getApplicants);
router.route("/status/:id/update").post(isAuthenticated, requireRole("recruiter"), updateStatus);

export default router;
