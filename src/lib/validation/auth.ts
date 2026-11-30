import { z } from "zod";
import { BUSINESS_DIVISIONS, THRIVE_ROLES } from "@/lib/rbac/types";

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(12, "Password must be at least 12 characters."),
});

export const passwordResetSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
});

export const inviteUserSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  fullName: z.string().trim().min(2, "Full name is required.").max(120),
  role: z.enum(THRIVE_ROLES),
  division: z.enum(BUSINESS_DIVISIONS),
});

export const bootstrapAdminSchema = z.object({
  email: z.string().trim().email(),
});
