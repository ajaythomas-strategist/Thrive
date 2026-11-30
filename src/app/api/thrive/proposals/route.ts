import { NextResponse } from "next/server";
import { z } from "zod";
import { authorizeApiRequest, recordAuditEvent } from "@/lib/auth/session";
import { isE2ETestAuthEnabled } from "@/lib/auth/test-auth";
import { getMockStore, newUuid } from "@/lib/data/mock-repo";
import { canApproveProposal } from "@/lib/rbac/matrix";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const createProposalSchema = z.object({
  opportunityId: z.string().uuid(),
  commercialValue: z.number().min(0),
  discountPct: z.number().min(0).max(100).default(0),
  scopeSummary: z.string().trim().min(5).max(3000),
  paymentTerms: z.string().trim().max(500).optional(),
});

const updateProposalSchema = z.object({
  id: z.string().uuid(),
  action: z.enum(["submit", "approve", "reject", "new_version"]),
});

export async function GET() {
  const auth = await authorizeApiRequest("proposals", "view");
  if ("response" in auth) return auth.response;

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    return NextResponse.json({ data: store.proposals, repository: "mocked" });
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("proposals")
    .select("id, opportunity_id, proposal_number, status, current_version_id, created_at")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    return NextResponse.json({ error: "Failed to load proposals." }, { status: 500 });
  }
  return NextResponse.json({ data: data ?? [] });
}

export async function POST(request: Request) {
  const auth = await authorizeApiRequest("proposals", "create");
  if ("response" in auth) return auth.response;

  const parsed = createProposalSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed.", details: parsed.error.flatten() }, { status: 400 });
  }

  const proposalNumber = `PRP-${Date.now()}`;
  const requiresApproval = parsed.data.discountPct > 10 || parsed.data.commercialValue > 200000;

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    const id = newUuid();
    store.proposals.unshift({
      id,
      opportunity_id: parsed.data.opportunityId,
      proposal_number: proposalNumber,
      status: requiresApproval ? "Internal Review" : "Draft",
      commercial_value: parsed.data.commercialValue,
      discount_pct: parsed.data.discountPct,
      scope_summary: parsed.data.scopeSummary,
      payment_terms: parsed.data.paymentTerms ?? null,
      version: 1,
      created_by: auth.user.id,
      approved_by: null,
      created_at: new Date().toISOString(),
    });
    await recordAuditEvent({
      actorUserId: auth.user.id,
      action: "proposals.create",
      module: "proposals",
      targetType: "proposal",
      targetId: id,
      status: "allowed",
      metadata: { requiresApproval },
    });
    return NextResponse.json({ id, proposalNumber, requiresApproval }, { status: 201 });
  }

  const supabase = await createServerSupabaseClient();
  const { data: proposal, error: propErr } = await supabase
    .from("proposals")
    .insert({
      opportunity_id: parsed.data.opportunityId,
      proposal_number: proposalNumber,
      status: requiresApproval ? "Internal Review" : "Draft",
      created_by: auth.user.id,
    })
    .select("id")
    .single();

  if (propErr || !proposal) {
    return NextResponse.json({ error: "Failed to create proposal." }, { status: 500 });
  }

  await recordAuditEvent({
    actorUserId: auth.user.id,
    action: "proposals.create",
    module: "proposals",
    targetType: "proposal",
    targetId: proposal.id,
    status: "allowed",
    metadata: { requiresApproval },
  });

  return NextResponse.json({ id: proposal.id, proposalNumber, requiresApproval }, { status: 201 });
}

export async function PATCH(request: Request) {
  const parsed = updateProposalSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Validation failed." }, { status: 400 });

  const requiredAction = parsed.data.action === "approve" || parsed.data.action === "reject" ? "approve" : "edit";
  const auth = await authorizeApiRequest("proposals", requiredAction);
  if ("response" in auth) return auth.response;

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    const row = store.proposals.find((p) => p.id === parsed.data.id);
    if (!row) return NextResponse.json({ error: "Proposal not found." }, { status: 404 });

    if (parsed.data.action === "approve") {
      if (!canApproveProposal(auth.user, row.created_by)) {
        return NextResponse.json(
          { error: "Self-approval of commercial proposals is prohibited." },
          { status: 403 }
        );
      }
      row.status = "Approved";
      row.approved_by = auth.user.id;
    } else if (parsed.data.action === "reject") {
      row.status = "Rejected";
    } else if (parsed.data.action === "submit") {
      row.status = "Sent";
    } else if (parsed.data.action === "new_version") {
      row.version += 1;
      row.status = "Draft";
    }

    await recordAuditEvent({
      actorUserId: auth.user.id,
      action: `proposals.${parsed.data.action}`,
      module: "proposals",
      targetType: "proposal",
      targetId: row.id,
      status: "allowed",
    });

    return NextResponse.json({ ok: true, id: row.id, status: row.status, version: row.version });
  }

  const supabase = await createServerSupabaseClient();
  const nextStatus =
    parsed.data.action === "approve"
      ? "Approved"
      : parsed.data.action === "reject"
      ? "Rejected"
      : parsed.data.action === "submit"
      ? "Sent"
      : "Draft";

  const { error } = await supabase
    .from("proposals")
    .update({ status: nextStatus })
    .eq("id", parsed.data.id);

  if (error) return NextResponse.json({ error: "Failed to update proposal." }, { status: 500 });
  return NextResponse.json({ ok: true, id: parsed.data.id, status: nextStatus });
}
