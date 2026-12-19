import mongoose from "mongoose";
import { Application } from "../models/application.model.js";
import { Job } from "../models/job.model.js";

const STATUS_MAP = {
  pending: "Pending",
  accepted: "Accepted",
  rejected: "Rejected",
};

export const applyJob = async (req, res) => {
  try {
    const userId = req.id;
    const jobId = req.params.id;

    if (!jobId || !mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(400).json({
        message: "Valid job ID is required.",
        success: false,
      });
    }

    const existingApplication = await Application.findOne({
      job: jobId,
      applicant: userId,
    });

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
      job: jobId,
      applicant: userId,
    });

    job.applications.push(newApplication._id);
    await job.save();

    return res.status(201).json({
      message: "Job applied successfully.",
      application: newApplication,
      success: true,
    });
  } catch (error) {
    console.error("applyJob error:", error);
    return res.status(500).json({
      message: "Internal server error.",
      success: false,
    });
  }
};

export const getAppliedJobs = async (req, res) => {
  try {
    const userId = req.id;
    const application = await Application.find({ applicant: userId })
      .sort({ createdAt: -1 })
      .populate({
        path: "job",
        populate: {
          path: "company",
          select: "name location logo",
        },
      });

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
    const applicationId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(applicationId)) {
      return res.status(400).json({
        message: "Invalid application ID.",
        success: false,
      });
    }

    const application = await Application.findOneAndDelete({
      _id: applicationId,
      applicant: req.id,
    });

    if (!application) {
      return res.status(404).json({
        message: "Application not found.",
        success: false,
      });
    }

    await Job.findByIdAndUpdate(application.job, {
      $pull: { applications: application._id },
    });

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
    const jobId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(400).json({
        message: "Invalid job ID.",
        success: false,
      });
    }

    const job = await Job.findOne({ _id: jobId, created_by: req.id }).populate({
      path: "applications",
      options: { sort: { createdAt: -1 } },
      populate: {
        path: "applicant",
        select: "-password",
      },
    });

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
    const applicationId = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(applicationId)) {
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

    const existing = await Application.findById(applicationId).populate("job");
    if (!existing) {
      return res.status(404).json({
        message: "Application not found.",
        success: false,
      });
    }

    if (!existing.job || existing.job.created_by.toString() !== req.id) {
      return res.status(403).json({
        message: "You are not authorized to update this application.",
        success: false,
      });
    }

    existing.status = normalized;
    await existing.save();

    return res.status(200).json({
      message: "Status updated successfully.",
      application: existing,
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
