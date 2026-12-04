"use client";

import { useState } from "react";

export function DriverRegisterForm() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    setPending(true);
    setError(null);
    setSaved(false);
    const form = new FormData(formEl);
    const payload = {
      telefon: String(form.get("telefon") ?? ""),
      arac_tipi: String(form.get("arac_tipi") ?? ""),
      istikamet: String(form.get("istikamet") ?? ""),
    };

    try {
      const res = await fetch("/api/drivers", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error || "Kayıt başarısız");
      }
      formEl.reset();
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Kayıt başarısız");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4 md:grid-cols-2">
      <div className="field">
        <label htmlFor="driver-telefon">Telefon</label>
        <input
          id="driver-telefon"
          name="telefon"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="05xx xxx xx xx"
          required
        />
      </div>
      <div className="field">
        <label htmlFor="driver-arac">Araç türü</label>
        <input
          id="driver-arac"
          name="arac_tipi"
          placeholder="Örn. Tenteli tır / Kırkayak"
          required
        />
      </div>
      <div className="field md:col-span-2">
        <label htmlFor="driver-istikamet">İstikamet</label>
        <input
          id="driver-istikamet"
          name="istikamet"
          placeholder="Örn. İstanbul, Ankara → İzmir"
          required
        />
      </div>
      {error ? (
        <p className="text-sm text-red-800 md:col-span-2">{error}</p>
      ) : null}
      {saved ? (
        <p className="text-sm text-[#00215b] md:col-span-2">
          Kaydınız alındı. Uygun iş çıkınca yönetim panelinden size WhatsApp
          ile ulaşılabilecek.
        </p>
      ) : null}
      <div className="md:col-span-2">
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? "Kaydediliyor…" : "Kaydet"}
        </button>
      </div>
    </form>
  );
}
