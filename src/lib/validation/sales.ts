import { z } from "zod";
import { OPPORTUNITY_STAGES } from "@/lib/sales/pipeline";

export const createOpportunitySchema = z.object({
  name: z.string().trim().min(3).max(200),
  organisationId: z.string().uuid().optional(),
  primaryContactId: z.string().uuid().optional(),
  leadId: z.string().uuid().optional(),
  parentOpportunityId: z.string().uuid().optional(),
  businessDivision: z.enum(["Training BD", "Project BD"]),
  estimatedDealValue: z.number().min(0).optional(),
  stage: z.enum(OPPORTUNITY_STAGES).default("Qualification"),
});

export const createFollowUpSchema = z.object({
  title: z.string().trim().min(2).max(200),
  businessDivision: z.enum(["Marketing", "CRM", "Sales", "Training BD", "Project BD"]),
  dueAt: z.string().datetime(),
  priority: z.enum(["Low", "Normal", "High", "Urgent"]).default("Normal"),
  leadId: z.string().uuid().optional(),
  opportunityId: z.string().uuid().optional(),
  contactId: z.string().uuid().optional(),
});

export const completeFollowUpSchema = z.object({
  completionOutcome: z.string().trim().min(3, "Outcome note is required to complete a follow-up."),
});
