import { Company } from "../models/company.model.js";
import { parseValidId } from "../utils/db.js";

export const registerCompany = async (req, res) => {
  try {
    const { companyName, location } = req.body;
    if (!companyName || !companyName.trim()) {
      return res.status(400).json({
        message: "Company name is required.",
        success: false,
      });
    }

    const existing = await Company.findByNameCaseInsensitive(companyName);
    if (existing) {
      return res.status(400).json({
        message: "A company with this name already exists.",
        success: false,
      });
    }

    const company = await Company.create({
      name: companyName.trim(),
      location: location?.trim() || "Not specified",
      userId: parseValidId(req.id),
    });

    return res.status(201).json({
      message: "Company registered successfully.",
      company,
      success: true,
    });
  } catch (error) {
    console.error("registerCompany error:", error);
    return res.status(500).json({
      message: "Internal server error.",
      success: false,
    });
  }
};

export const getCompany = async (req, res) => {
  try {
    const companies = await Company.findByUserId(parseValidId(req.id));
    return res.status(200).json({
      companies,
      success: true,
    });
  } catch (error) {
    console.error("getCompany error:", error);
    return res.status(500).json({
      message: "Internal server error.",
      success: false,
    });
  }
};

export const getCompanyById = async (req, res) => {
  try {
    const companyId = parseValidId(req.params.id);
    if (!companyId) {
      return res.status(400).json({
        message: "Invalid company ID.",
        success: false,
      });
    }

    const company = await Company.findByIdAndUserId(companyId, parseValidId(req.id));
    if (!company) {
      return res.status(404).json({
        message: "Company not found.",
        success: false,
      });
    }

    return res.status(200).json({
      company,
      success: true,
    });
  } catch (error) {
    console.error("getCompanyById error:", error);
    return res.status(500).json({
      message: "Internal server error.",
      success: false,
    });
  }
};

export const updateCompany = async (req, res) => {
  try {
    const companyId = parseValidId(req.params.id);
    if (!companyId) {
      return res.status(400).json({
        message: "Invalid company ID.",
        success: false,
      });
    }

    const { name, description, website, location } = req.body;
    if (!name || !name.trim() || !location || !location.trim()) {
      return res.status(400).json({
        message: "Company name and location are required.",
        success: false,
      });
    }

    const company = await Company.updateByIdAndUserId(
      companyId,
      parseValidId(req.id),
      {
        name: name.trim(),
        location: location.trim(),
        description: description?.trim() ?? "",
        website: website?.trim() ?? "",
      }
    );

    if (!company) {
      return res.status(404).json({
        message: "Company not found.",
        success: false,
      });
    }

    return res.status(200).json({
      message: "Company updated successfully.",
      company,
      success: true,
    });
  } catch (error) {
    console.error("updateCompany error:", error);
    return res.status(500).json({
      message: "Internal server error.",
      success: false,
    });
  }
};
