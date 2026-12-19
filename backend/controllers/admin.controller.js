import { Application } from "../models/application.model.js";
import { Company } from "../models/company.model.js";
import { Job } from "../models/job.model.js";
import { User } from "../models/user.model.js";
import { parseValidId } from "../utils/db.js";

export const getAdminStats = async (_req, res) => {
  try {
    const [users, students, recruiters, companies, jobs, applications] =
      await Promise.all([
        User.count(),
        User.count({ role: "student" }),
        User.count({ role: "recruiter" }),
        Company.count(),
        Job.count(),
        Application.count(),
      ]);

    return res.status(200).json({
      stats: { users, students, recruiters, companies, jobs, applications },
      success: true,
    });
  } catch (error) {
    console.error("getAdminStats error:", error);
    return res.status(500).json({
      message: "Internal server error.",
      success: false,
    });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const { role, keyword } = req.query;
    const validRole =
      role && ["student", "recruiter", "admin"].includes(role) ? role : undefined;
    const searchKeyword = keyword && keyword.trim() ? keyword.trim() : undefined;

    const users = await User.findAll({
      role: validRole,
      keyword: searchKeyword,
    });

    return res.status(200).json({
      users,
      success: true,
    });
  } catch (error) {
    console.error("getAllUsers error:", error);
    return res.status(500).json({
      message: "Internal server error.",
      success: false,
    });
  }
};

export const deleteUserByAdmin = async (req, res) => {
  try {
    const targetId = parseValidId(req.params.id);
    if (!targetId) {
      return res.status(400).json({
        message: "Invalid user ID.",
        success: false,
      });
    }

    if (String(targetId) === String(req.id)) {
      return res.status(400).json({
        message: "You cannot delete your own admin account.",
        success: false,
      });
    }

    // Foreign key ON DELETE CASCADE cleans up companies, jobs, and applications.
    const deleted = await User.deleteById(targetId);
    if (!deleted) {
      return res.status(404).json({
        message: "User not found.",
        success: false,
      });
    }

    return res.status(200).json({
      message: "User deleted successfully.",
      success: true,
    });
  } catch (error) {
    console.error("deleteUserByAdmin error:", error);
    return res.status(500).json({
      message: "Internal server error.",
      success: false,
    });
  }
};

export const getAllPlatformJobs = async (_req, res) => {
  try {
    const jobs = await Job.findAllForAdmin();
    return res.status(200).json({
      jobs,
      success: true,
    });
  } catch (error) {
    console.error("getAllPlatformJobs error:", error);
    return res.status(500).json({
      message: "Internal server error.",
      success: false,
    });
  }
};

export const deleteJobByAdmin = async (req, res) => {
  try {
    const jobId = parseValidId(req.params.id);
    if (!jobId) {
      return res.status(400).json({
        message: "Invalid job ID.",
        success: false,
      });
    }

    const deleted = await Job.deleteById(jobId);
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
    console.error("deleteJobByAdmin error:", error);
    return res.status(500).json({
      message: "Internal server error.",
      success: false,
    });
  }
};

export const getAllPlatformCompanies = async (_req, res) => {
  try {
    const companies = await Company.findAllWithOwner();
    return res.status(200).json({
      companies,
      success: true,
    });
  } catch (error) {
    console.error("getAllPlatformCompanies error:", error);
    return res.status(500).json({
      message: "Internal server error.",
      success: false,
    });
  }
};

export const deleteCompanyByAdmin = async (req, res) => {
  try {
    const companyId = parseValidId(req.params.id);
    if (!companyId) {
      return res.status(400).json({
        message: "Invalid company ID.",
        success: false,
      });
    }

    // Foreign key ON DELETE CASCADE cleans up jobs and their applications.
    const deleted = await Company.deleteById(companyId);
    if (!deleted) {
      return res.status(404).json({
        message: "Company not found.",
        success: false,
      });
    }

    return res.status(200).json({
      message: "Company deleted successfully.",
      success: true,
    });
  } catch (error) {
    console.error("deleteCompanyByAdmin error:", error);
    return res.status(500).json({
      message: "Internal server error.",
      success: false,
    });
  }
};
