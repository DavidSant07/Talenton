import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Flag,
  LoaderCircle,
  Send,
  X,
} from "lucide-react";
import { supabase } from "../lib/supabase";

const REPORT_REASONS = [
  "Información engañosa o incompleta",
  "Posible fraude o solicitud sospechosa",
  "Contenido inapropiado",
  "Oportunidad vencida o desactualizada",
  "Otro motivo",
];

function getErrorMessage(error: unknown) {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }

  return "No se pudo enviar el reporte.";
}

export function ReportOpportunityModal({
  opportunityId,
  opportunityTitle,
  reporterId,
  onClose,
}: {
  opportunityId: string;
  opportunityTitle: string;
  reporterId: string;
  onClose: () => void;
}) {
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [details, setDetails] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const submitReport = async () => {
    setError("");

    if (details.trim().length < 10) {
      setError("Describe el problema con al menos 10 caracteres.");
      return;
    }

    setSending(true);

    try {
      const { error: reportError } = await supabase
        .from("moderation_reports")
        .insert({
          reporter_id: reporterId,
          target_type: "opportunity",
          target_id: opportunityId,
          reason,
          details: details.trim(),
          status: "pending",
        });

      if (reportError) {
        throw reportError;
      }

      setSent(true);
    } catch (submitError) {
      setError(getErrorMessage(submitError));
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onClick={sending ? undefined : onClose}
    >
      <section
        className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#0F172A]">
              <Flag className="h-5 w-5 text-red-500" />
              Reportar oportunidad
            </h2>

            <p className="mt-1 text-sm leading-6 text-slate-500">
              Tu reporte será revisado por el equipo administrador.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={sending}
            className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
            aria-label="Cerrar reporte"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mb-5 rounded-2xl bg-slate-50 p-4">
          <p className="text-xs font-semibold text-slate-400">
            Oportunidad reportada
          </p>

          <p className="mt-1 text-sm font-bold text-[#0F172A]">
            {opportunityTitle}
          </p>
        </div>

        {sent ? (
          <div className="py-6 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100">
              <CheckCircle2 className="h-7 w-7 text-[#10B981]" />
            </div>

            <h3 className="text-lg font-extrabold text-[#0F172A]">
              Reporte enviado
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Gracias por ayudar a mantener TALENTON como una plataforma
              segura.
            </p>

            <button
              type="button"
              onClick={onClose}
              className="mt-5 rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#1D4ED8]"
            >
              Cerrar
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-bold text-[#0F172A]">
                Motivo del reporte
              </label>

              <select
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition-all focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/20"
              >
                {REPORT_REASONS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-bold text-[#0F172A]">
                Detalles del problema
              </label>

              <textarea
                rows={5}
                maxLength={800}
                value={details}
                onChange={(event) => {
                  setDetails(event.target.value);
                  setError("");
                }}
                placeholder="Explica qué información consideras incorrecta, riesgosa o inapropiada."
                className="w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition-all focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/20"
              />

              <p className="mt-1 text-right text-xs text-slate-400">
                {details.length}/800
              </p>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <div className="flex gap-3 border-t border-slate-100 pt-5">
              <button
                type="button"
                onClick={onClose}
                disabled={sending}
                className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-bold text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={() => void submitReport()}
                disabled={sending}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-500 py-3 text-sm font-bold text-white transition-colors hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {sending ? (
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}

                {sending ? "Enviando..." : "Enviar reporte"}
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

