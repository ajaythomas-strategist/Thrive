export const THRIVE_ROLES = [
  "super_admin",
  "ceo_management",
  "marketing",
  "sales",
  "training_bd",
  "project_bd",
] as const;

export type ThriveRole = (typeof THRIVE_ROLES)[number];

export const PERMISSION_ACTIONS = [
  "view",
  "create",
  "edit",
  "delete",
  "assign",
  "export",
  "import",
  "approve",
  "manage",
  "configure",
] as const;

export type PermissionAction = (typeof PERMISSION_ACTIONS)[number];

export const VISIBILITY_SCOPES = [
  "all",
  "division",
  "team",
  "own",
  "public",
] as const;

export type VisibilityScope = (typeof VISIBILITY_SCOPES)[number];

export const BUSINESS_DIVISIONS = [
  "Admin",
  "Management",
  "Marketing",
  "Sales",
  "Training BD",
  "Project BD",
  "General",
] as const;

export type BusinessDivision = (typeof BUSINESS_DIVISIONS)[number];

export const USER_STATUSES = [
  "invited",
  "active",
  "suspended",
  "deactivated",
] as const;

export type UserStatus = (typeof USER_STATUSES)[number];

export type ThriveModule =
  | "dashboard"
  | "crm"
  | "leads"
  | "marketing"
  | "sales_pipeline"
  | "training_bd"
  | "project_bd"
  | "proposals"
  | "email_mailbox"
  | "reports"
  | "user_management"
  | "system_settings"
  | "audit_logs";

export interface ThriveUserContext {
  id: string;
  email: string;
  fullName: string;
  role: ThriveRole;
  division: BusinessDivision;
  status: UserStatus;
  isGloballyDisabled?: boolean;
  teamId?: string | null;
}
