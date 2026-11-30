import { NextResponse } from "next/server";
import { z } from "zod";
import { authorizeApiRequest } from "@/lib/auth/session";
import { isE2ETestAuthEnabled } from "@/lib/auth/test-auth";
import { getMockStore, newUuid } from "@/lib/data/mock-repo";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const createServiceOrPartnerSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("service"),
    serviceCode: z.string().trim().min(2).max(40),
    name: z.string().trim().min(3).max(200),
    category: z.string().trim().min(2).max(100),
    description: z.string().trim().min(5).max(500),
    indicativeTimeline: z.string().trim().min(2).max(80),
  }),
  z.object({
    kind: z.literal("partner"),
    name: z.string().trim().min(2).max(150),
    specialty: z.string().trim().min(2).max(150),
  }),
]);

export async function GET() {
  const auth = await authorizeApiRequest("project_bd", "view");
  if ("response" in auth) return auth.response;

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    return NextResponse.json({
      data: store.projectServices,
      partners: store.projectPartners,
      opportunities: store.opportunities.filter((o) => o.business_division === "Project BD"),
      repository: "mocked",
    });
  }

  const supabase = await createServerSupabaseClient();
  const [srvRes, oppRes] = await Promise.all([
    supabase
      .from("project_services")
      .select("id, service_code, name, category_id, description, indicative_timeline, is_active")
      .order("name", { ascending: true })
      .limit(100),
    supabase
      .from("opportunities")
      .select("id, name, stage")
      .eq("business_division", "Project BD")
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  if (srvRes.error) {
    return NextResponse.json({ error: "Failed to load Project BD services." }, { status: 500 });
  }

  return NextResponse.json({
    data: srvRes.data ?? [],
    partners: [],
    opportunities: oppRes.data ?? [],
  });
}

export async function POST(request: Request) {
  const auth = await authorizeApiRequest("project_bd", "create");
  if ("response" in auth) return auth.response;

  const parsed = createServiceOrPartnerSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Validation failed." }, { status: 400 });

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    const id = newUuid();
    if (parsed.data.kind === "partner") {
      store.projectPartners.unshift({
        id,
        name: parsed.data.name,
        specialty: parsed.data.specialty,
        status: "Active",
      });
    } else {
      store.projectServices.unshift({
        id,
        service_code: parsed.data.serviceCode,
        name: parsed.data.name,
        category: parsed.data.category,
        description: parsed.data.description,
        indicative_timeline: parsed.data.indicativeTimeline,
        is_active: true,
      });
    }
    return NextResponse.json({ id }, { status: 201 });
  }

  if (parsed.data.kind === "partner") {
    return NextResponse.json({ error: "Partner records are linked to Project Opportunities in PostgreSQL." }, { status: 400 });
  }

  const supabase = await createServerSupabaseClient();
  const { data: cat } = await supabase
    .from("project_categories")
    .select("id")
    .eq("is_active", true)
    .limit(1)
    .single();

  if (!cat) {
    return NextResponse.json({ error: "No active project_categories lookup found." }, { status: 500 });
  }

  const { data, error } = await supabase
    .from("project_services")
    .insert({
      service_code: parsed.data.serviceCode,
      name: parsed.data.name,
      category_id: cat.id,
      description: parsed.data.description,
      indicative_timeline: parsed.data.indicativeTimeline,
      is_active: true,
      created_by: auth.user.id,
    })
    .select("id")
    .single();

  if (error) return NextResponse.json({ error: "Failed to create project service." }, { status: 500 });
  return NextResponse.json({ id: data.id }, { status: 201 });
}
