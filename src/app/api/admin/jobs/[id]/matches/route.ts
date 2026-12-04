import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { findDriversForJob } from "@/lib/drivers";
import { getJob } from "@/lib/jobs";
import { whatsappNotifyDriverUrl } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, ctx: Ctx) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const { id } = await ctx.params;
  const job = await getJob(id);
  if (!job) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const drivers = await findDriversForJob(job);
  return NextResponse.json(
    {
      jobId: job.id,
      matches: drivers.map((driver) => ({
        ...driver,
        whatsappUrl: whatsappNotifyDriverUrl(driver.telefon, job),
      })),
    },
    { headers: { "cache-control": "private, no-store" } },
  );
}
