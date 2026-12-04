import type { Metadata } from "next";
import Link from "next/link";
import { DriverRegisterForm } from "@/components/DriverRegisterForm";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { whatsappGeneralUrl } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Şoför Kaydı",
  description:
    "Telefon, araç türü ve istikamet bilgilerinizi kaydedin; uygun açık sevkiyatlar için bilgilendirilin.",
};

export default function SoforKayitPage() {
  return (
    <div>
      <div className="bg-[#00215b] pb-16 pt-32 text-white">
        <SiteHeader whatsappUrl={whatsappGeneralUrl()} />
        <div id="icerik" className="site-shell">
          <p className="eyebrow">Şoför kaydı</p>
          <h1 className="display mt-2 max-w-3xl text-4xl leading-tight text-white sm:text-5xl">
            İstikamet ve aracınızı kaydedin
          </h1>
          <p className="mt-4 max-w-2xl leading-relaxed text-white/80">
            Uygun açık sevkiyat çıktığında yönetim ekibi kayıtlı numaranıza
            WhatsApp üzerinden ulaşabilir.
          </p>
        </div>
      </div>

      <section className="section pt-10">
        <div className="site-shell max-w-2xl">
          <div className="border border-[#00215b]/10 bg-white p-6">
            <DriverRegisterForm />
          </div>
          <p className="mt-8 text-sm text-[var(--steel)]">
            Açık işlere bakmak için{" "}
            <Link
              href="/acik-sevkiyatlar"
              className="underline decoration-[#f45905] underline-offset-4"
            >
              Açık Sevkiyatlar
            </Link>{" "}
            sayfasına gidin.
          </p>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
