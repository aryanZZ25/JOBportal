import bcrypt from "bcryptjs";
import { User } from "../models/user.model.js";

/**
 * Ensure a default admin account exists so administrators can sign in.
 */
export async function ensureDefaultAdmin() {
  try {
    const existingAdmin = await User.findOne({ role: "admin" });
    if (existingAdmin) return;

    const email = (process.env.ADMIN_EMAIL || "admin@jobportal.com").toLowerCase().trim();
    const password = process.env.ADMIN_PASSWORD || "Admin@123";
    const hashedPassword = await bcrypt.hash(password, 10);

    await User.create({
      fullname: "Platform Admin",
      email,
      phoneNumber: 9000000000,
      password: hashedPassword,
      role: "admin",
    });

    console.log(`Default admin created: ${email}`);
  } catch (error) {
    console.error("Failed to seed default admin:", error);
  }
}
