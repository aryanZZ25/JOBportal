import { Application } from "../models/application.model.js";
import { Job } from "../models/job.model.js";
import { parseValidId } from "../utils/db.js";

const STATUS_MAP = {
  pending: "Pending",
  accepted: "Accepted",
  rejected: "Rejected",
};

export const applyJob = async (req, res) => {
  try {
    const userId = parseValidId(req.id);
    const jobId = parseValidId(req.params.id);

    if (!jobId) {
      return res.status(400).json({
        message: "Valid job ID is required.",
        success: false,
      });
    }

    const existingApplication = await Application.findByJobAndApplicant(jobId, userId);
    if (existingApplication) {
      return res.status(400).json({
        message: "You have already applied to this job.",
        success: false,
      });
    }

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        message: "Job not found.",
        success: false,
      });
    }

    const newApplication = await Application.create({
      jobId,
      applicantId: userId,
    });

    return res.status(201).json({
      message: "Job applied successfully.",
      application: newApplication,
      success: true,
    });
  } catch (error) {
    if (error?.code === "ER_DUP_ENTRY") {
      return res.status(400).json({
        message: "You have already applied to this job.",
        success: false,
      });
    }
    console.error("applyJob error:", error);
    return res.status(500).json({
      message: "Internal server error.",
      success: false,
    });
  }
};

export const getAppliedJobs = async (req, res) => {
  try {
    const application = await Application.findAppliedByUser(parseValidId(req.id));
    return res.status(200).json({
      application,
      success: true,
    });
  } catch (error) {
    console.error("getAppliedJobs error:", error);
    return res.status(500).json({
      message: "Internal server error.",
      success: false,
    });
  }
};

export const withdrawApplication = async (req, res) => {
  try {
    const applicationId = parseValidId(req.params.id);
    if (!applicationId) {
      return res.status(400).json({
        message: "Invalid application ID.",
        success: false,
      });
    }

    const deleted = await Application.deleteByIdAndApplicant(
      applicationId,
      parseValidId(req.id)
    );
    if (!deleted) {
      return res.status(404).json({
        message: "Application not found.",
        success: false,
      });
    }

    return res.status(200).json({
      message: "Application withdrawn.",
      success: true,
    });
  } catch (error) {
    console.error("withdrawApplication error:", error);
    return res.status(500).json({
      message: "Internal server error.",
      success: false,
    });
  }
};

export const getApplicants = async (req, res) => {
  try {
    const jobId = parseValidId(req.params.id);
    if (!jobId) {
      return res.status(400).json({
        message: "Invalid job ID.",
        success: false,
      });
    }

    const job = await Application.findJobWithApplicants(jobId, parseValidId(req.id));
    if (!job) {
      return res.status(404).json({
        message: "Job not found.",
        success: false,
      });
    }

    return res.status(200).json({
      job,
      success: true,
    });
  } catch (error) {
    console.error("getApplicants error:", error);
    return res.status(500).json({
      message: "Internal server error.",
      success: false,
    });
  }
};

export const updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const applicationId = parseValidId(req.params.id);

    if (!applicationId) {
      return res.status(400).json({
        message: "Invalid application ID.",
        success: false,
      });
    }

    const normalized = STATUS_MAP[String(status || "").trim().toLowerCase()];
    if (!normalized) {
      return res.status(400).json({
        message: "Invalid status. Must be Pending, Accepted, or Rejected.",
        success: false,
      });
    }

    const existing = await Application.findByIdWithJobOwner(applicationId);
    if (!existing) {
      return res.status(404).json({
        message: "Application not found.",
        success: false,
      });
    }

    if (!existing.job || existing.job.created_by !== String(req.id)) {
      return res.status(403).json({
        message: "You are not authorized to update this application.",
        success: false,
      });
    }

    const updated = await Application.updateStatus(applicationId, normalized);

    return res.status(200).json({
      message: "Status updated successfully.",
      application: updated,
      success: true,
    });
  } catch (error) {
    console.error("updateStatus error:", error);
    return res.status(500).json({
      message: "Internal server error.",
      success: false,
    });
  }
};
