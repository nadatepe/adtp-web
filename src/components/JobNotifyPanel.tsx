"use client";

import { useEffect, useState } from "react";
import type { Job } from "@/lib/jobs";

type Match = {
  id: string;
  telefon: string;
  arac_tipi: string;
  istikamet: string;
  whatsappUrl: string;
};

type Props = {
  job: Job;
  onClose: () => void;
};

function formatPhone(digits: string): string {
  if (digits.length === 12 && digits.startsWith("90")) {
    return `0${digits.slice(2, 5)} ${digits.slice(5, 8)} ${digits.slice(8, 10)} ${digits.slice(10)}`;
  }
  return digits;
}

export function JobNotifyPanel({ job, onClose }: Props) {
  const [matches, setMatches] = useState<Match[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  useEffect(() => {
    let cancelled = false;
    setMatches(null);
    setError(null);
    (async () => {
      try {
        const res = await fetch(`/api/admin/jobs/${job.id}/matches`);
        if (!res.ok) throw new Error("Eşleşmeler alınamadı");
        const data = (await res.json()) as { matches: Match[] };
        if (!cancelled) setMatches(data.matches);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Hata");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [job.id]);

  return (
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto bg-[#00215b]/60 px-4 py-8"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="notify-title"
        className="w-full max-w-xl bg-white shadow-[0_24px_60px_rgba(0,33,91,0.28)]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 bg-[#00215b] px-5 py-4 text-white">
          <div>
            <p className="eyebrow">Şoför bildirimi</p>
            <h2 id="notify-title" className="display text-2xl text-white">
              {job.yukleme_yeri} → {job.sevk_yeri}
            </h2>
            <p className="mt-1 text-sm text-white/75">
              İstikamet / araç eşleşen kayıtlı numaralar. WhatsApp sohbeti açılır;
              mesajı siz gönderirsiniz.
            </p>
          </div>
          <button type="button" className="btn btn-ghost btn-xs" onClick={onClose}>
            Kapat
          </button>
        </div>

        <div className="p-5">
          {error ? <p className="text-sm text-red-800">{error}</p> : null}
          {matches === null && !error ? (
            <p className="text-sm text-[var(--steel)]">Eşleşmeler yükleniyor…</p>
          ) : null}
          {matches && matches.length === 0 ? (
            <p className="text-sm text-[var(--steel)]">
              Bu güzergâh / araç için aktif şoför kaydı yok.
            </p>
          ) : null}
          {matches && matches.length > 0 ? (
            <ul className="flex flex-col gap-3">
              {matches.map((match) => (
                <li
                  key={match.id}
                  className="flex flex-col gap-3 border border-[#d5d9e6] p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="display text-[1.05rem] text-[var(--navy)]">
                      {formatPhone(match.telefon)}
                    </p>
                    <p className="mt-1 text-sm text-[var(--steel)]">
                      {match.arac_tipi} · {match.istikamet}
                    </p>
                  </div>
                  <a
                    className="btn btn-wa btn-sm shrink-0"
                    href={match.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    WhatsApp
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </div>
  );
}
