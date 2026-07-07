import { useState } from "react";
import {
  ExternalLink,
  FileText,
  LoaderCircle,
  X,
} from "lucide-react";
import { supabase } from "../lib/supabase";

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

  return "No se pudo abrir el CV.";
}

function normalizeCvPath(cvPath: string) {
  const path = cvPath.trim().replace(/^\/+/, "");

  return path.startsWith("cvs/") ? path.replace(/^cvs\//, "") : path;
}

export function ApplicantCvViewer({
  cvPath,
}: {
  cvPath: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [signedUrl, setSignedUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const openViewer = async () => {
    setIsOpen(true);
    setError("");

    if (signedUrl) return;

    setLoading(true);

    try {
      const { data, error: signedUrlError } = await supabase.storage
        .from("cvs")
        .createSignedUrl(normalizeCvPath(cvPath), 600);

      if (signedUrlError) {
        throw signedUrlError;
      }

      if (!data?.signedUrl) {
        throw new Error("No se pudo generar el acceso temporal al CV.");
      }

      setSignedUrl(data.signedUrl);
    } catch (openError) {
      setError(getErrorMessage(openError));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => void openViewer()}
        className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#1D4ED8]"
      >
        <FileText className="h-4 w-4" />
        Ver CV seguro
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <section className="flex h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
            <header className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h3 className="font-extrabold text-[#0F172A]">
                  CV del postulante
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Acceso temporal y privado al documento.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                aria-label="Cerrar visor de CV"
              >
                <X className="h-5 w-5" />
              </button>
            </header>

            <div className="min-h-0 flex-1 bg-slate-100 p-4">
              {loading ? (
                <div className="flex h-full items-center justify-center">
                  <LoaderCircle className="h-7 w-7 animate-spin text-[#2563EB]" />
                </div>
              ) : error ? (
                <div className="flex h-full items-center justify-center">
                  <div className="max-w-md rounded-2xl border border-red-200 bg-red-50 p-5 text-center">
                    <p className="text-sm text-red-600">{error}</p>
                  </div>
                </div>
              ) : signedUrl ? (
                <iframe
                  src={signedUrl}
                  title="CV del postulante"
                  className="h-full w-full rounded-xl border border-slate-200 bg-white"
                />
              ) : null}
            </div>

            {signedUrl && (
              <footer className="flex justify-end border-t border-slate-100 p-4">
                <a
                  href={signedUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-600 transition-colors hover:bg-slate-50"
                >
                  <ExternalLink className="h-4 w-4" />
                  Abrir en otra pestaña
                </a>
              </footer>
            )}
          </section>
        </div>
      )}
    </>
  );
}

