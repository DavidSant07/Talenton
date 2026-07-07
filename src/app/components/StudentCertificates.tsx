import { useEffect, useState } from "react";
import {
  Award,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock,
  Eye,
  LoaderCircle,
  X,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { supabase } from "../lib/supabase";

type CertificateMode = "preview" | "full";

interface Certificate {
  id: string;
  code: string;
  opportunityTitle: string;
  organizationName: string;
  hours: number;
  issuedAt: string;
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Fecha no disponible";
  }

  return new Intl.DateTimeFormat("es-PE", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
}

function CertificateModal({
  certificate,
  onClose,
}: {
  certificate: Certificate;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <section
        className="w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="flex items-center justify-between border-b border-slate-100 p-5">
          <div>
            <h3 className="font-extrabold text-[#0F172A]">
              Certificado verificable
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Constancia emitida por TALENTON.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            aria-label="Cerrar certificado"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <main className="p-7 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-100">
            <Award className="h-8 w-8 text-[#8B5CF6]" />
          </div>

          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#8B5CF6]">
            Certificado de participación
          </p>

          <h2 className="mt-4 text-2xl font-extrabold text-[#0F172A]">
            {certificate.opportunityTitle}
          </h2>

          <p className="mx-auto mt-4 max-w-lg leading-7 text-slate-600">
            Se reconoce la participación satisfactoria en la oportunidad
            desarrollada junto a <strong>{certificate.organizationName}</strong>.
          </p>

          <div className="my-6 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-slate-50 p-4">
              <Clock className="mx-auto mb-2 h-5 w-5 text-[#2563EB]" />
              <p className="text-xl font-extrabold text-[#0F172A]">
                {certificate.hours} h
              </p>
              <p className="text-xs text-slate-500">Horas registradas</p>
            </div>

            <div className="rounded-2xl bg-slate-50 p-4">
              <CalendarDays className="mx-auto mb-2 h-5 w-5 text-[#10B981]" />
              <p className="text-sm font-extrabold text-[#0F172A]">
                {formatDate(certificate.issuedAt)}
              </p>
              <p className="text-xs text-slate-500">Fecha de emisión</p>
            </div>
          </div>

          <div className="rounded-xl border border-dashed border-violet-200 bg-violet-50 p-3">
            <p className="text-xs text-slate-500">Código verificable</p>
            <p className="mt-1 break-all font-mono text-sm font-bold text-[#7C3AED]">
              {certificate.code}
            </p>
          </div>
        </main>
      </section>
    </div>
  );
}

export function StudentCertificates({
  mode,
  finishedCount,
}: {
  mode: CertificateMode;
  finishedCount: number;
}) {
  const { user } = useApp();

  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedCertificate, setSelectedCertificate] =
    useState<Certificate | null>(null);

  useEffect(() => {
    let active = true;

    const loadCertificates = async () => {
      if (!user?.id) {
        if (active) {
          setCertificates([]);
          setLoading(false);
        }

        return;
      }

      setLoading(true);
      setError("");

      const { data, error: certificatesError } = await supabase
        .from("certificates")
        .select(
          "id, certificate_code, opportunity_title, organization_name, hours, issued_at"
        )
        .eq("student_id", user.id)
        .order("issued_at", { ascending: false });

      if (!active) return;

      if (certificatesError) {
        console.error("Error cargando certificados:", certificatesError);
        setError("No se pudieron cargar los certificados.");
        setLoading(false);
        return;
      }

      const formattedCertificates: Certificate[] = (data || []).map((item) => {
        const row = item as Record<string, unknown>;

        return {
          id: String(row.id || ""),
          code: String(row.certificate_code || ""),
          opportunityTitle: String(
            row.opportunity_title || "Participación TALENTON"
          ),
          organizationName: String(
            row.organization_name || "Organización TALENTON"
          ),
          hours: Number(row.hours || 0),
          issuedAt: String(row.issued_at || ""),
        };
      });

      setCertificates(formattedCertificates);
      setLoading(false);
    };

    void loadCertificates();

    return () => {
      active = false;
    };
  }, [user?.id]);

  const isPreview = mode === "preview";
  const visibleCertificates = isPreview ? certificates.slice(0, 1) : certificates;

  if (loading) {
    return (
      <section className="rounded-2xl border border-slate-100 bg-white p-5">
        <div className="flex min-h-[120px] items-center justify-center">
          <LoaderCircle className="h-5 w-5 animate-spin text-[#8B5CF6]" />
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="rounded-2xl border border-red-200 bg-red-50 p-5">
        <p className="text-sm text-red-600">{error}</p>
      </section>
    );
  }

  if (certificates.length === 0) {
    return (
      <section
        className={
          isPreview
            ? "rounded-2xl border border-slate-100 bg-white p-5"
            : "rounded-3xl border border-slate-100 bg-white p-8 text-center"
        }
      >
        {!isPreview && (
          <>
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-100">
              <Award className="h-7 w-7 text-[#8B5CF6]" />
            </div>

            <h2 className="text-lg font-bold text-[#0F172A]">
              Aún no tienes certificados emitidos
            </h2>
          </>
        )}

        <div
          className={
            isPreview
              ? "rounded-xl bg-[#F8FAFC] p-4"
              : "mx-auto mt-4 max-w-md rounded-xl bg-[#F8FAFC] p-4"
          }
        >
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-100">
              <Award className="h-5 w-5 text-[#8B5CF6]" />
            </div>

            <div className="text-left">
              <p className="text-sm font-semibold text-[#0F172A]">
                Aún no tienes certificados verificables
              </p>

              <p className="mt-1 text-xs leading-5 text-slate-500">
                {finishedCount > 0
                  ? "Tienes participaciones finalizadas. Recarga la página si el certificado fue emitido recientemente."
                  : "Finaliza una participación para obtener una constancia verificable."}
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      <section
        className={
          isPreview
            ? "rounded-2xl border border-slate-100 bg-white p-5"
            : "space-y-5"
        }
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2
              className={
                isPreview
                  ? "text-base font-bold text-[#0F172A]"
                  : "text-xl font-extrabold text-[#0F172A]"
              }
            >
              Certificaciones
            </h2>

            {!isPreview && (
              <p className="mt-1 text-sm text-slate-500">
                Constancias verificables obtenidas en TALENTON.
              </p>
            )}
          </div>

          <span className="text-sm font-bold text-[#8B5CF6]">
            {certificates.length}
          </span>
        </div>

        <div className={isPreview ? "" : "grid gap-4 md:grid-cols-2"}>
          {visibleCertificates.map((certificate) => (
            <article
              key={certificate.id}
              className="rounded-2xl border border-violet-100 bg-gradient-to-br from-white to-violet-50 p-5"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-100">
                  <Award className="h-5 w-5 text-[#8B5CF6]" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-[#0F172A]">
                    {certificate.opportunityTitle}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {certificate.organizationName}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {certificate.hours} horas
                    </span>

                    <span className="flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#10B981]" />
                      Verificable
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCertificate(certificate)}
                className="mt-4 inline-flex items-center gap-2 rounded-xl border border-violet-200 bg-white px-3 py-2 text-xs font-bold text-[#7C3AED] transition-colors hover:bg-violet-50"
              >
                <Eye className="h-3.5 w-3.5" />
                Ver certificado
              </button>
            </article>
          ))}
        </div>
      </section>

      {selectedCertificate && (
        <CertificateModal
          certificate={selectedCertificate}
          onClose={() => setSelectedCertificate(null)}
        />
      )}
    </>
  );
}

