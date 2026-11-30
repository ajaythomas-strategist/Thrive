import { NextResponse } from "next/server";
import { z } from "zod";
import { authorizeApiRequest } from "@/lib/auth/session";
import { isE2ETestAuthEnabled } from "@/lib/auth/test-auth";
import { getMockStore, newUuid } from "@/lib/data/mock-repo";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const createProgrammeSchema = z.object({
  programmeCode: z.string().trim().min(2).max(40),
  name: z.string().trim().min(3).max(200),
  category: z.string().trim().min(2).max(100),
  subjectArea: z.string().trim().min(2).max(100),
  deliveryMode: z.enum(["Online", "On-Campus", "Hybrid"]).default("Hybrid"),
  indicativePrice: z.number().min(0),
});

export async function GET() {
  const auth = await authorizeApiRequest("training_bd", "view");
  if ("response" in auth) return auth.response;

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    return NextResponse.json({
      data: store.trainingProgrammes,
      opportunities: store.opportunities.filter((o) => o.business_division === "Training BD"),
      repository: "mocked",
    });
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("training_programmes")
    .select("id, programme_code, name, category, subject_area, delivery_mode, indicative_price, is_active")
    .order("name", { ascending: true })
    .limit(100);

  if (error) {
    return NextResponse.json({ error: "Failed to load Training BD programmes." }, { status: 500 });
  }

  return NextResponse.json({ data: data ?? [], opportunities: [] });
}

export async function POST(request: Request) {
  const auth = await authorizeApiRequest("training_bd", "create");
  if ("response" in auth) return auth.response;

  const parsed = createProgrammeSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Validation failed." }, { status: 400 });

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    const id = newUuid();
    store.trainingProgrammes.unshift({
      id,
      programme_code: parsed.data.programmeCode,
      name: parsed.data.name,
      category: parsed.data.category,
      subject_area: parsed.data.subjectArea,
      delivery_mode: parsed.data.deliveryMode,
      indicative_price: parsed.data.indicativePrice,
      is_active: true,
    });
    return NextResponse.json({ id }, { status: 201 });
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("training_programmes")
    .insert({
      programme_code: parsed.data.programmeCode,
      name: parsed.data.name,
      category: parsed.data.category,
      subject_area: parsed.data.subjectArea,
      delivery_mode: parsed.data.deliveryMode,
      indicative_price: parsed.data.indicativePrice,
      is_active: true,
    })
    .select("id")
    .single();

  if (error) return NextResponse.json({ error: "Failed to create training programme." }, { status: 500 });
  return NextResponse.json({ id: data.id }, { status: 201 });
}
