import { z } from "zod";

export const createOrganisationSchema = z.object({
  name: z.string().trim().min(2).max(200),
  orgType: z.enum([
    "College",
    "University",
    "Educational Institution",
    "School / Training Institution",
    "Corporate Company",
    "Government Organisation",
    "NGO / Non-Profit",
    "Individual Business Prospect",
    "Other",
  ]),
  industry: z.string().trim().max(100).optional(),
  website: z.string().trim().max(255).optional(),
  officialEmail: z.string().trim().email().optional().or(z.literal("")),
  phone: z.string().trim().max(30).optional(),
  city: z.string().trim().max(100).optional(),
  state: z.string().trim().max(100).optional(),
  divisionScope: z.enum(["Training BD", "Project BD", "Both", "General"]).default("General"),
});

export const createContactSchema = z
  .object({
    fullName: z.string().trim().min(2).max(150),
    organisationId: z.string().uuid().optional(),
    organisationName: z.string().trim().min(2).max(200).optional(),
    orgType: z
      .enum([
        "College",
        "University",
        "Educational Institution",
        "School / Training Institution",
        "Corporate Company",
        "Government Organisation",
        "NGO / Non-Profit",
        "Individual Business Prospect",
        "Other",
      ])
      .optional(),
    city: z.string().trim().max(100).optional(),
    state: z.string().trim().max(100).optional(),
    departmentId: z.string().uuid().optional(),
    designation: z.string().trim().max(120).optional(),
    officialEmail: z.string().trim().email().optional().or(z.literal("")),
    mobileNumber: z.string().trim().max(30).optional(),
    whatsappNumber: z.string().trim().max(30).optional(),
  })
  .refine((d) => Boolean(d.officialEmail || d.mobileNumber), {
    message: "At least one contactable method (email or mobile number) is required.",
  });

export const createLeadSchema = z
  .object({
    title: z.string().trim().min(3).max(200),
    organisationId: z.string().uuid().optional(),
    contactId: z.string().uuid().optional(),
    intakeEmail: z.string().trim().email().optional().or(z.literal("")),
    intakePhone: z.string().trim().max(30).optional(),
    originalLeadSourceId: z.string().uuid(),
    businessDivision: z.enum(["Training BD", "Project BD", "Unassigned"]).default("Unassigned"),
    serviceInterest: z.array(z.string().min(1)).min(1),
    temperature: z.enum(["Hot", "Warm", "Cold"]).default("Warm"),
    estimatedDealValue: z.number().min(0).optional(),
  })
  .refine((d) => Boolean(d.contactId || d.intakeEmail || d.intakePhone), {
    message: "Provide a linked contact, intake email, or intake phone.",
  });
