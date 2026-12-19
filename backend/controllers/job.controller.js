import mongoose from "mongoose";
import { Application } from "../models/application.model.js";
import { Company } from "../models/company.model.js";
import { Job } from "../models/job.model.js";

export const postJob = async (req, res) => {
  try {
    const {
      title,
      description,
      requirements,
      salary,
      location,
      jobType,
      experience,
      position,
      companyId,
    } = req.body;

    if (
      !title ||
      !description ||
      !requirements ||
      salary === undefined ||
      salary === "" ||
      !location ||
      !jobType ||
      experience === undefined ||
      experience === "" ||
      !position ||
      !companyId
    ) {
      return res.status(400).json({
        message: "All required job fields must be provided.",
        success: false,
      });
    }

    if (!mongoose.Types.ObjectId.isValid(companyId)) {
      return res.status(400).json({
        message: "Invalid company ID.",
        success: false,
      });
    }

    const company = await Company.findOne({ _id: companyId, userId: req.id });
    if (!company) {
      return res.status(404).json({
        message: "Selected company not found for your account.",
        success: false,
      });
    }

    const requirementsList = Array.isArray(requirements)
      ? requirements.map((r) => String(r).trim()).filter(Boolean)
      : String(requirements)
          .split(",")
          .map((r) => r.trim())
          .filter(Boolean);

    const job = await Job.create({
      title: title.trim(),
      description: description.trim(),
      requirements: requirementsList,
      salary: Number(salary),
      location: location.trim(),
      jobType: jobType.trim(),
      experienceLevel: Number(experience),
      position: String(position).trim(),
      company: companyId,
      created_by: req.id,
    });

    return res.status(201).json({
      message: "New job created successfully.",
      job,
      success: true,
    });
  } catch (error) {
    console.error("postJob error:", error);
    return res.status(500).json({
      message: "Internal server error.",
      success: false,
    });
  }
};

export const getAllJobs = async (req, res) => {
  try {
    const keyword = (req.query.keyword || "").trim();
    const query = keyword
      ? {
          $or: [
            { title: { $regex: keyword, $options: "i" } },
            { description: { $regex: keyword, $options: "i" } },
            { location: { $regex: keyword, $options: "i" } },
          ],
        }
      : {};

    const jobs = await Job.find(query)
      .populate({ path: "company", select: "name location logo website" })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      jobs,
      success: true,
    });
  } catch (error) {
    console.error("getAllJobs error:", error);
    return res.status(500).json({
      message: "Internal server error.",
      success: false,
    });
  }
};

export const getJobById = async (req, res) => {
  try {
    const jobId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(400).json({
        message: "Invalid job ID.",
        success: false,
      });
    }

    const job = await Job.findById(jobId).populate({
      path: "company",
      select: "name description location logo website",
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
    console.error("getJobById error:", error);
    return res.status(500).json({
      message: "Internal server error.",
      success: false,
    });
  }
};

export const getAdminJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ created_by: req.id })
      .populate({ path: "company", select: "name location" })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      jobs,
      success: true,
    });
  } catch (error) {
    console.error("getAdminJobs error:", error);
    return res.status(500).json({
      message: "Internal server error.",
      success: false,
    });
  }
};

export const updateJob = async (req, res) => {
  try {
    const jobId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(400).json({
        message: "Invalid job ID.",
        success: false,
      });
    }

    const {
      title,
      description,
      requirements,
      salary,
      location,
      jobType,
      experience,
      position,
      companyId,
    } = req.body;

    if (
      !title ||
      !description ||
      !requirements ||
      salary === undefined ||
      salary === "" ||
      !location ||
      !jobType ||
      experience === undefined ||
      experience === "" ||
      !position
    ) {
      return res.status(400).json({
        message: "All required job fields must be provided.",
        success: false,
      });
    }

    const updateData = {
      title: title.trim(),
      description: description.trim(),
      requirements: Array.isArray(requirements)
        ? requirements.map((r) => String(r).trim()).filter(Boolean)
        : String(requirements)
            .split(",")
            .map((r) => r.trim())
            .filter(Boolean),
      salary: Number(salary),
      location: location.trim(),
      jobType: jobType.trim(),
      experienceLevel: Number(experience),
      position: String(position).trim(),
    };

    if (companyId) {
      if (!mongoose.Types.ObjectId.isValid(companyId)) {
        return res.status(400).json({
          message: "Invalid company ID.",
          success: false,
        });
      }
      const company = await Company.findOne({ _id: companyId, userId: req.id });
      if (!company) {
        return res.status(404).json({
          message: "Selected company not found for your account.",
          success: false,
        });
      }
      updateData.company = companyId;
    }

    const job = await Job.findOneAndUpdate(
      { _id: jobId, created_by: req.id },
      updateData,
      { new: true, runValidators: true }
    );

    if (!job) {
      return res.status(404).json({
        message: "Job not found.",
        success: false,
      });
    }

    return res.status(200).json({
      message: "Job updated successfully.",
      job,
      success: true,
    });
  } catch (error) {
    console.error("updateJob error:", error);
    return res.status(500).json({
      message: "Internal server error.",
      success: false,
    });
  }
};

export const deleteJob = async (req, res) => {
  try {
    const jobId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(400).json({
        message: "Invalid job ID.",
        success: false,
      });
    }

    const job = await Job.findOneAndDelete({ _id: jobId, created_by: req.id });
    if (!job) {
      return res.status(404).json({
        message: "Job not found.",
        success: false,
      });
    }

    await Application.deleteMany({ job: jobId });

    return res.status(200).json({
      message: "Job deleted successfully.",
      success: true,
    });
  } catch (error) {
    console.error("deleteJob error:", error);
    return res.status(500).json({
      message: "Internal server error.",
      success: false,
    });
  }
};
