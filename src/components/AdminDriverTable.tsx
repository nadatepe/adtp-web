"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Driver } from "@/lib/drivers";

type Props = {
  drivers: Driver[];
};

function formatPhone(digits: string): string {
  if (digits.length === 12 && digits.startsWith("90")) {
    return `0${digits.slice(2, 5)} ${digits.slice(5, 8)} ${digits.slice(8, 10)} ${digits.slice(10)}`;
  }
  return digits;
}

export function AdminDriverTable({ drivers }: Props) {
  const router = useRouter();
  const [pendingId, setPendingId] = useState<string | null>(null);

  async function toggle(driver: Driver) {
    setPendingId(driver.id);
    await fetch(`/api/admin/drivers/${driver.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ active: !driver.active }),
    });
    router.refresh();
    setPendingId(null);
  }

  async function remove(driver: Driver) {
    if (!confirm(`${formatPhone(driver.telefon)} silinsin mi?`)) return;
    setPendingId(driver.id);
    await fetch(`/api/admin/drivers/${driver.id}`, { method: "DELETE" });
    router.refresh();
    setPendingId(null);
  }

  if (drivers.length === 0) {
    return (
      <p className="text-[var(--steel)]">
        Henüz şoför kaydı yok.{" "}
        <a href="/sofor-kayit" className="underline underline-offset-4">
          /sofor-kayit
        </a>{" "}
        üzerinden kayıt alınır.
      </p>
    );
  }

  return (
    <div className="table-wrap">
      <table className="admin-table min-w-[720px]">
        <thead>
          <tr>
            <th>Telefon</th>
            <th>Araç</th>
            <th>İstikamet</th>
            <th>Durum</th>
            <th>İşlem</th>
          </tr>
        </thead>
        <tbody>
          {drivers.map((driver) => {
            const busy = pendingId === driver.id;
            return (
              <tr key={driver.id}>
                <td className="whitespace-nowrap font-medium text-[var(--navy)]">
                  {formatPhone(driver.telefon)}
                </td>
                <td>{driver.arac_tipi || "—"}</td>
                <td>{driver.istikamet || "—"}</td>
                <td>
                  <span
                    className={`badge ${driver.active ? "badge-on" : "badge-off"}`}
                  >
                    {driver.active ? "Aktif" : "Pasif"}
                  </span>
                </td>
                <td>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      className="btn btn-outline btn-xs"
                      disabled={busy}
                      onClick={() => toggle(driver)}
                    >
                      {driver.active ? "Pasifleştir" : "Aktifleştir"}
                    </button>
                    <button
                      type="button"
                      className="btn btn-xs"
                      style={{ background: "#7f1d1d", color: "white" }}
                      disabled={busy}
                      onClick={() => remove(driver)}
                    >
                      Sil
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
