import type {
  BusinessDivision,
  PermissionAction,
  ThriveModule,
  ThriveRole,
  ThriveUserContext,
  VisibilityScope,
} from "./types";

interface RuleEntry {
  actions: readonly PermissionAction[];
  scope: VisibilityScope;
}

type RoleMatrix = Record<ThriveRole, Partial<Record<ThriveModule, RuleEntry>>>;

/**
 * Authoritative RBAC Matrix aligned with Prompt 05 & Prompt 26.
 * Default record scope for commercial executives is `own` ("Own Only").
 * Private Gmail/Outlook mailboxes are strictly owner-only (`email_mailbox`).
 */
export const RBAC_MATRIX: RoleMatrix = {
  super_admin: {
    dashboard: { actions: ["view", "configure"], scope: "all" },
    crm: { actions: ["view", "create", "edit", "delete", "assign", "export", "import"], scope: "all" },
    leads: { actions: ["view", "create", "edit", "delete", "assign", "export", "import"], scope: "all" },
    marketing: { actions: ["view", "create", "edit", "delete", "manage", "configure"], scope: "all" },
    sales_pipeline: { actions: ["view", "create", "edit", "delete", "assign", "approve", "configure"], scope: "all" },
    training_bd: { actions: ["view", "create", "edit", "delete", "assign", "approve", "configure"], scope: "all" },
    project_bd: { actions: ["view", "create", "edit", "delete", "assign", "approve", "configure"], scope: "all" },
    proposals: { actions: ["view", "create", "edit", "delete", "approve"], scope: "all" },
    // Super Admin can configure OAuth settings, NEVER read another user's private mailbox
    email_mailbox: { actions: ["configure"], scope: "own" },
    reports: { actions: ["view", "export", "configure"], scope: "all" },
    user_management: { actions: ["view", "create", "edit", "delete", "manage"], scope: "all" },
    system_settings: { actions: ["view", "edit", "configure"], scope: "all" },
    audit_logs: { actions: ["view", "export"], scope: "all" },
  },
  ceo_management: {
    dashboard: { actions: ["view"], scope: "all" },
    crm: { actions: ["view", "export"], scope: "all" },
    leads: { actions: ["view", "export"], scope: "all" },
    marketing: { actions: ["view", "export", "approve"], scope: "all" },
    sales_pipeline: { actions: ["view", "export", "approve"], scope: "all" },
    training_bd: { actions: ["view", "export", "approve"], scope: "all" },
    project_bd: { actions: ["view", "export", "approve"], scope: "all" },
    proposals: { actions: ["view", "export", "approve"], scope: "all" },
    email_mailbox: { actions: [], scope: "own" },
    reports: { actions: ["view", "export"], scope: "all" },
    user_management: { actions: ["view"], scope: "all" },
    system_settings: { actions: ["view"], scope: "all" },
    audit_logs: { actions: ["view"], scope: "all" },
  },
  marketing: {
    dashboard: { actions: ["view"], scope: "division" },
    crm: { actions: ["view", "create", "edit", "import"], scope: "all" },
    leads: { actions: ["view", "create", "edit", "assign", "import"], scope: "all" },
    marketing: { actions: ["view", "create", "edit", "delete", "assign", "manage"], scope: "all" },
    reports: { actions: ["view", "export"], scope: "division" },
    email_mailbox: { actions: ["view", "create"], scope: "own" },
  },
  sales: {
    dashboard: { actions: ["view"], scope: "own" },
    crm: { actions: ["view", "create", "edit", "assign"], scope: "own" },
    leads: { actions: ["view", "create", "edit", "assign"], scope: "own" },
    marketing: { actions: ["view"], scope: "public" },
    sales_pipeline: { actions: ["view", "create", "edit", "assign"], scope: "own" },
    proposals: { actions: ["view", "create", "edit"], scope: "own" },
    email_mailbox: { actions: ["view", "create"], scope: "own" },
    reports: { actions: ["view"], scope: "own" },
  },
  training_bd: {
    dashboard: { actions: ["view"], scope: "own" },
    crm: { actions: ["view", "create", "edit"], scope: "own" },
    leads: { actions: ["view", "create", "edit", "assign"], scope: "own" },
    marketing: { actions: ["view"], scope: "public" },
    sales_pipeline: { actions: ["view", "create", "edit"], scope: "own" },
    training_bd: { actions: ["view", "create", "edit", "assign"], scope: "own" },
    proposals: { actions: ["view", "create", "edit"], scope: "own" },
    email_mailbox: { actions: ["view", "create"], scope: "own" },
    reports: { actions: ["view"], scope: "own" },
  },
  project_bd: {
    dashboard: { actions: ["view"], scope: "own" },
    crm: { actions: ["view", "create", "edit"], scope: "own" },
    leads: { actions: ["view", "create", "edit", "assign"], scope: "own" },
    marketing: { actions: ["view"], scope: "public" },
    sales_pipeline: { actions: ["view", "create", "edit"], scope: "own" },
    project_bd: { actions: ["view", "create", "edit", "assign"], scope: "own" },
    proposals: { actions: ["view", "create", "edit"], scope: "own" },
    email_mailbox: { actions: ["view", "create"], scope: "own" },
    reports: { actions: ["view"], scope: "own" },
  },
};

export function isUserActive(user: ThriveUserContext | null | undefined): boolean {
  if (!user) return false;
  return user.status === "active" && user.isGloballyDisabled !== true;
}

export function hasPermission(
  user: ThriveUserContext | null | undefined,
  module: ThriveModule,
  action: PermissionAction
): boolean {
  if (!isUserActive(user) || !user) return false;
  const entry = RBAC_MATRIX[user.role]?.[module];
  if (!entry) return false;
  return entry.actions.includes(action);
}

export function canAccessDivision(
  user: ThriveUserContext,
  targetDivision: BusinessDivision
): boolean {
  if (!isUserActive(user)) return false;
  if (user.role === "super_admin" || user.role === "ceo_management") return true;
  if (targetDivision === "Training BD") {
    return user.role === "training_bd" || user.division === "Training BD";
  }
  if (targetDivision === "Project BD") {
    return user.role === "project_bd" || user.division === "Project BD";
  }
  return user.division === targetDivision || targetDivision === "General";
}

export interface RecordAccessInput {
  module: ThriveModule;
  action: PermissionAction;
  recordOwnerId: string;
  recordDivision?: BusinessDivision;
  visibilityMode?: "own_only" | "division_read";
}

export function canAccessRecord(
  user: ThriveUserContext | null | undefined,
  input: RecordAccessInput
): boolean {
  if (!isUserActive(user) || !user) return false;
  if (!hasPermission(user, input.module, input.action)) return false;

  // Private mailbox content is strictly owner-only, even for Super Admin & CEO
  if (input.module === "email_mailbox" && input.action === "view") {
    return input.recordOwnerId === user.id;
  }

  // Enforce strict Training BD vs. Project BD division isolation
  if (input.recordDivision && !canAccessDivision(user, input.recordDivision)) {
    return false;
  }

  const rule = RBAC_MATRIX[user.role]?.[input.module];
  if (!rule) return false;

  if (rule.scope === "all") return true;
  if (input.recordOwnerId === user.id) return true;

  if (
    input.visibilityMode === "division_read" &&
    input.action === "view" &&
    input.recordDivision &&
    canAccessDivision(user, input.recordDivision)
  ) {
    return true;
  }

  return false;
}

export function canApproveProposal(
  user: ThriveUserContext | null | undefined,
  submittedByUserId: string
): boolean {
  if (!hasPermission(user, "proposals", "approve") || !user) return false;
  // Prevent self-approval of restricted commercial proposals
  return user.id !== submittedByUserId;
}
