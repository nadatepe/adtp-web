import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { listAllDrivers } from "@/lib/drivers";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const drivers = await listAllDrivers();
  return NextResponse.json(drivers, {
    headers: { "cache-control": "private, no-store" },
  });
}
