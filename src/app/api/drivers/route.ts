import { NextResponse } from "next/server";
import { createDriver } from "@/lib/drivers";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const driver = await createDriver({
      telefon: String(body.telefon ?? ""),
      arac_tipi: String(body.arac_tipi ?? ""),
      istikamet: String(body.istikamet ?? ""),
    });
    return NextResponse.json(
      {
        id: driver.id,
        telefon: driver.telefon,
        arac_tipi: driver.arac_tipi,
        istikamet: driver.istikamet,
      },
      { status: 201 },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "create_failed";
    const status =
      message.includes("telefon") ||
      message.includes("Araç") ||
      message.includes("İstikamet")
        ? 400
        : 500;
    console.error("create driver failed", message);
    return NextResponse.json({ error: message }, { status });
  }
}
