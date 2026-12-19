import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";
import { parseValidId } from "../utils/db.js";

function getCookieOptions(maxAge) {
  const isProd = process.env.NODE_ENV === "production";
  return {
    maxAge,
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
  };
}

function sanitizeUser(userDoc) {
  return {
    _id: userDoc._id,
    fullname: userDoc.fullname,
    email: userDoc.email,
    phoneNumber: userDoc.phoneNumber,
    role: userDoc.role,
    profile: userDoc.profile || {},
  };
}

export const register = async (req, res) => {
  try {
    const { fullname, email, phoneNumber, password, role } = req.body;
    if (!fullname || !email || !phoneNumber || !password || !role) {
      return res.status(400).json({
        message: "All fields are required.",
        success: false,
      });
    }

    if (!["student", "recruiter"].includes(role)) {
      return res.status(400).json({
        message: "Role must be student or recruiter.",
        success: false,
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = await User.findByEmail(normalizedEmail);
    if (existingUser) {
      return res.status(400).json({
        message: "User already exists with this email.",
        success: false,
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const createdUser = await User.create({
      fullname: fullname.trim(),
      email: normalizedEmail,
      phoneNumber: String(phoneNumber).trim(),
      password: hashedPassword,
      role,
    });

    return res.status(201).json({
      message: "Account created successfully.",
      user: sanitizeUser(createdUser),
      success: true,
    });
  } catch (error) {
    if (error?.code === "ER_DUP_ENTRY") {
      return res.status(400).json({
        message: "User already exists with this email.",
        success: false,
      });
    }
    console.error("register error:", error);
    return res.status(500).json({
      message: "Internal server error.",
      success: false,
    });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password, role } = req.body;
    if (!email || !password || !role) {
      return res.status(400).json({
        message: "Email, password, and role are required.",
        success: false,
      });
    }

    const user = await User.findByEmail(email, { includePassword: true });
    if (!user) {
      return res.status(400).json({
        message: "Incorrect email or password.",
        success: false,
      });
    }

    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return res.status(400).json({
        message: "Incorrect email or password.",
        success: false,
      });
    }

    if (role !== user.role) {
      return res.status(400).json({
        message: "Account does not match the selected role.",
        success: false,
      });
    }

    const token = jwt.sign({ userId: user._id }, process.env.SECRET_KEY, {
      expiresIn: "1d",
    });

    return res
      .status(200)
      .cookie("token", token, getCookieOptions(24 * 60 * 60 * 1000))
      .json({
        message: `Welcome back, ${user.fullname}.`,
        user: sanitizeUser(user),
        success: true,
      });
  } catch (error) {
    console.error("login error:", error);
    return res.status(500).json({
      message: "Internal server error.",
      success: false,
    });
  }
};

export const logout = async (_req, res) => {
  try {
    return res
      .status(200)
      .cookie("token", "", getCookieOptions(0))
      .json({
        message: "Logged out successfully.",
        success: true,
      });
  } catch (error) {
    console.error("logout error:", error);
    return res.status(500).json({
      message: "Internal server error.",
      success: false,
    });
  }
};

export const getCurrentUser = async (req, res) => {
  try {
    const userId = parseValidId(req.id);
    const user = userId ? await User.findById(userId) : null;
    if (!user) {
      return res.status(404).json({
        message: "User not found.",
        success: false,
      });
    }

    return res.status(200).json({
      user: sanitizeUser(user),
      success: true,
    });
  } catch (error) {
    console.error("getCurrentUser error:", error);
    return res.status(500).json({
      message: "Internal server error.",
      success: false,
    });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const { fullname, email, phoneNumber, bio, skills } = req.body || {};
    const userId = parseValidId(req.id);
    const user = userId ? await User.findById(userId) : null;

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
        success: false,
      });
    }

    const updates = {};
    if (fullname) updates.fullname = fullname.trim();
    if (email) updates.email = email.toLowerCase().trim();
    if (phoneNumber) updates.phoneNumber = String(phoneNumber).trim();
    if (bio !== undefined) updates.bio = bio;
    if (skills !== undefined) {
      updates.skills = Array.isArray(skills)
        ? skills.map((s) => String(s).trim()).filter(Boolean)
        : String(skills)
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);
    }

    if (req.file) {
      updates.resume = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;
      updates.resumeOriginalName = req.file.originalname;
    }

    const updatedUser = await User.updateProfile(userId, updates);

    return res.status(200).json({
      message: "Profile updated successfully.",
      user: sanitizeUser(updatedUser),
      success: true,
    });
  } catch (error) {
    if (error?.code === "ER_DUP_ENTRY") {
      return res.status(400).json({
        message: "Another account already uses this email.",
        success: false,
      });
    }
    console.error("updateProfile error:", error);
    return res.status(500).json({
      message: "Internal server error.",
      success: false,
    });
  }
};
