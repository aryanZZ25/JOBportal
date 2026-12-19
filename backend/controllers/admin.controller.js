import mongoose from "mongoose";
import { Application } from "../models/application.model.js";
import { Company } from "../models/company.model.js";
import { Job } from "../models/job.model.js";
import { User } from "../models/user.model.js";

export const getAdminStats = async (_req, res) => {
  try {
    const [users, students, recruiters, companies, jobs, applications] =
      await Promise.all([
        User.countDocuments(),
        User.countDocuments({ role: "student" }),
        User.countDocuments({ role: "recruiter" }),
        Company.countDocuments(),
        Job.countDocuments(),
        Application.countDocuments(),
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
    const query = {};
    if (role && ["student", "recruiter", "admin"].includes(role)) {
      query.role = role;
    }
    if (keyword && keyword.trim()) {
      const term = keyword.trim();
      query.$or = [
        { fullname: { $regex: term, $options: "i" } },
        { email: { $regex: term, $options: "i" } },
      ];
    }

    const users = await User.find(query)
      .select("-password")
      .sort({ createdAt: -1 });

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
    const targetId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(targetId)) {
      return res.status(400).json({
        message: "Invalid user ID.",
        success: false,
      });
    }

    if (targetId === req.id) {
      return res.status(400).json({
        message: "You cannot delete your own admin account.",
        success: false,
      });
    }

    const user = await User.findByIdAndDelete(targetId);
    if (!user) {
      return res.status(404).json({
        message: "User not found.",
        success: false,
      });
    }

    if (user.role === "student") {
      const studentApps = await Application.find({ applicant: targetId }).select("_id job");
      const appIds = studentApps.map((a) => a._id);
      if (appIds.length > 0) {
        await Job.updateMany(
          { applications: { $in: appIds } },
          { $pull: { applications: { $in: appIds } } }
        );
        await Application.deleteMany({ _id: { $in: appIds } });
      }
    } else if (user.role === "recruiter") {
      const recruiterJobs = await Job.find({ created_by: targetId }).select("_id");
      const jobIds = recruiterJobs.map((j) => j._id);
      if (jobIds.length > 0) {
        await Application.deleteMany({ job: { $in: jobIds } });
        await Job.deleteMany({ _id: { $in: jobIds } });
      }
      await Company.deleteMany({ userId: targetId });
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
    const jobs = await Job.find()
      .populate({ path: "company", select: "name location" })
      .populate({ path: "created_by", select: "fullname email" })
      .sort({ createdAt: -1 });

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
    const jobId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(400).json({
        message: "Invalid job ID.",
        success: false,
      });
    }

    const job = await Job.findByIdAndDelete(jobId);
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
    console.error("deleteJobByAdmin error:", error);
    return res.status(500).json({
      message: "Internal server error.",
      success: false,
    });
  }
};

export const getAllPlatformCompanies = async (_req, res) => {
  try {
    const companies = await Company.find()
      .populate({ path: "userId", select: "fullname email" })
      .sort({ createdAt: -1 });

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
    const companyId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(companyId)) {
      return res.status(400).json({
        message: "Invalid company ID.",
        success: false,
      });
    }

    const company = await Company.findByIdAndDelete(companyId);
    if (!company) {
      return res.status(404).json({
        message: "Company not found.",
        success: false,
      });
    }

    const companyJobs = await Job.find({ company: companyId }).select("_id");
    const jobIds = companyJobs.map((j) => j._id);
    if (jobIds.length > 0) {
      await Application.deleteMany({ job: { $in: jobIds } });
      await Job.deleteMany({ _id: { $in: jobIds } });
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
