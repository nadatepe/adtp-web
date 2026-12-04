import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { deleteDriver, setDriverActive } from "@/lib/drivers";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, ctx: Ctx) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const { id } = await ctx.params;
  const body = (await request.json()) as Record<string, unknown>;

  if (typeof body.active === "boolean") {
    const driver = await setDriverActive(id, body.active);
    if (!driver) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }
    return NextResponse.json(driver);
  }

  return NextResponse.json({ error: "invalid_body" }, { status: 400 });
}

export async function DELETE(_request: Request, ctx: Ctx) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const { id } = await ctx.params;
  const ok = await deleteDriver(id);
  if (!ok) return NextResponse.json({ error: "not_found" }, { status: 404 });
  return new NextResponse(null, { status: 204 });
}
