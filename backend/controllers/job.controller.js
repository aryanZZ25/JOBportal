import { Company } from "../models/company.model.js";
import { Job } from "../models/job.model.js";
import { parseValidId } from "../utils/db.js";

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

    const parsedCompanyId = parseValidId(companyId);
    if (!parsedCompanyId) {
      return res.status(400).json({
        message: "Invalid company ID.",
        success: false,
      });
    }

    const recruiterId = parseValidId(req.id);
    const company = await Company.findByIdAndUserId(parsedCompanyId, recruiterId);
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
      companyId: parsedCompanyId,
      createdBy: recruiterId,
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
    const jobs = await Job.findAll({ keyword });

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
    const jobId = parseValidId(req.params.id);
    if (!jobId) {
      return res.status(400).json({
        message: "Invalid job ID.",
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
    const jobs = await Job.findByCreator(parseValidId(req.id));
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
    const jobId = parseValidId(req.params.id);
    if (!jobId) {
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

    const recruiterId = parseValidId(req.id);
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
      const parsedCompanyId = parseValidId(companyId);
      if (!parsedCompanyId) {
        return res.status(400).json({
          message: "Invalid company ID.",
          success: false,
        });
      }
      const company = await Company.findByIdAndUserId(parsedCompanyId, recruiterId);
      if (!company) {
        return res.status(404).json({
          message: "Selected company not found for your account.",
          success: false,
        });
      }
      updateData.companyId = parsedCompanyId;
    }

    const job = await Job.updateByIdAndCreator(jobId, recruiterId, updateData);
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
    const jobId = parseValidId(req.params.id);
    if (!jobId) {
      return res.status(400).json({
        message: "Invalid job ID.",
        success: false,
      });
    }

    const deleted = await Job.deleteByIdAndCreator(jobId, parseValidId(req.id));
    if (!deleted) {
      return res.status(404).json({
        message: "Job not found.",
        success: false,
      });
    }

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
