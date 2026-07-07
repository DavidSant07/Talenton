import { useEffect, useState } from "react";
import {
  type LucideIcon,
  AlertCircle,
  Eye,
  EyeOff,
  Link2,
  LoaderCircle,
  Mail,
  Save,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { useApp } from "../context/AppContext";
import { supabase } from "../lib/supabase";
import { StudentProfilePreview } from "./StudentProfilePreview";

interface StudentPreferences {
  showEmailToOrganizations: boolean;
  showProfessionalLinksToOrganizations: boolean;
}

const DEFAULT_PREFERENCES: StudentPreferences = {
  showEmailToOrganizations: true,
  showProfessionalLinksToOrganizations: true,
};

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

  return "No se pudieron guardar las preferencias.";
}

export function StudentSettings() {
  const { user } = useApp();

  const [preferences, setPreferences] =
    useState<StudentPreferences>(DEFAULT_PREFERENCES);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    const studentId = user?.id;

    if (!studentId) {
      setLoading(false);
      return;
    }

    let active = true;

    const loadPreferences = async () => {
      setLoading(true);
      setLoadError("");

      const { data, error } = await supabase
        .from("student_preferences")
        .select(
          "show_email_to_organizations, show_professional_links_to_organizations"
        )
        .eq("student_id", studentId)
        .maybeSingle();

      if (!active) return;

      if (error) {
        setLoadError("No se pudieron cargar tus preferencias.");
        setLoading(false);
        return;
      }

      if (data) {
        setPreferences({
          showEmailToOrganizations:
            data.show_email_to_organizations ?? true,
          showProfessionalLinksToOrganizations:
            data.show_professional_links_to_organizations ?? true,
        });
      }

      setLoading(false);
    };

    void loadPreferences();

    return () => {
      active = false;
    };
  }, [user?.id]);

  const savePreferences = async () => {
    if (!user?.id) return;

    setSaving(true);

    try {
      const { error } = await supabase
        .from("student_preferences")
        .upsert(
          {
            student_id: user.id,
            show_email_to_organizations:
              preferences.showEmailToOrganizations,
            show_professional_links_to_organizations:
              preferences.showProfessionalLinksToOrganizations,
          },
          {
            onConflict: "student_id",
          }
        );

      if (error) {
        throw error;
      }

      toast.success("Preferencias de privacidad actualizadas.");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[360px] items-center justify-center">
        <LoaderCircle className="h-7 w-7 animate-spin text-[#2563EB]" />
      </div>
    );
  }

  if (loadError) {
    return (
      <section className="rounded-3xl border border-red-200 bg-red-50 p-7 text-center">
        <AlertCircle className="mx-auto mb-3 h-9 w-9 text-red-500" />

        <h2 className="text-lg font-extrabold text-red-700">
          No se pudo cargar Configuración
        </h2>

        <p className="mt-2 text-sm text-red-600">{loadError}</p>
      </section>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <section>
        <h1 className="text-2xl font-extrabold text-[#0F172A]">
          Configuración
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Controla qué información pueden ver las organizaciones mientras
          evalúan tus postulaciones.
        </p>
      </section>

      <section className="rounded-3xl border border-blue-100 bg-blue-50 p-5">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#2563EB]" />

          <div>
            <h2 className="font-bold text-[#0F172A]">
              Privacidad de tu perfil
            </h2>

            <p className="mt-1 text-sm leading-6 text-slate-600">
              Estas opciones se aplican mientras una organización revisa tu
              postulación. Al ser aceptado, podrá ver los datos necesarios
              para coordinar el proyecto.
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="mb-6">
          <h2 className="font-bold text-[#0F172A]">
            Visibilidad para organizaciones
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Estas preferencias solo controlan correo y enlaces profesionales.
            Tus habilidades, carrera y mensaje de postulación seguirán
            apareciendo para evaluar tu perfil.
          </p>
        </div>

        <div className="space-y-4">
          <PreferenceToggle
            icon={Mail}
            title="Mostrar correo electrónico"
            description="Permite que la organización vea tu correo durante la evaluación."
            enabled={preferences.showEmailToOrganizations}
            onToggle={() =>
              setPreferences((current) => ({
                ...current,
                showEmailToOrganizations:
                  !current.showEmailToOrganizations,
              }))
            }
          />

          <PreferenceToggle
            icon={Link2}
            title="Mostrar enlaces profesionales"
            description="Permite mostrar tu portafolio y LinkedIn durante la evaluación."
            enabled={preferences.showProfessionalLinksToOrganizations}
            onToggle={() =>
              setPreferences((current) => ({
                ...current,
                showProfessionalLinksToOrganizations:
                  !current.showProfessionalLinksToOrganizations,
              }))
            }
          />
        </div>

        <div className="mt-6 flex justify-end border-t border-slate-100 pt-5">
          <button
            type="button"
            onClick={() => void savePreferences()}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-bold text-white transition-all hover:-translate-y-0.5 hover:bg-[#1D4ED8] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}

            {saving ? "Guardando..." : "Guardar preferencias"}
          </button>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100">
              <Eye className="h-5 w-5 text-slate-600" />
            </div>

            <div>
              <h2 className="font-bold text-[#0F172A]">
                Cómo ve tu perfil una organización
              </h2>

              <p className="mt-1 text-sm leading-6 text-slate-500">
                Revisa la información visible durante la evaluación de una
                postulación.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowPreview(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-bold text-[#2563EB] transition-colors hover:bg-blue-100"
          >
            <Eye className="h-4 w-4" />
            Vista previa de mi perfil
          </button>
        </div>
      </section>

      {showPreview && user?.id && (
        <StudentProfilePreview
          studentId={user.id}
          showEmail={preferences.showEmailToOrganizations}
          showProfessionalLinks={
            preferences.showProfessionalLinksToOrganizations
          }
          onClose={() => setShowPreview(false)}
        />
      )}
    </div>
  );
}

function PreferenceToggle({
  icon: Icon,
  title,
  description,
  enabled,
  onToggle,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  enabled: boolean;
  onToggle: () => void;
}) {
  return (
    <article className="flex flex-col gap-4 rounded-2xl border border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
            enabled ? "bg-blue-50" : "bg-slate-100"
          }`}
        >
          {enabled ? (
            <Icon className="h-5 w-5 text-[#2563EB]" />
          ) : (
            <EyeOff className="h-5 w-5 text-slate-500" />
          )}
        </div>

        <div>
          <h3 className="font-bold text-[#0F172A]">{title}</h3>

          <p className="mt-1 text-sm leading-6 text-slate-500">
            {description}
          </p>
        </div>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        onClick={onToggle}
        className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
          enabled ? "bg-[#2563EB]" : "bg-slate-300"
        }`}
        aria-label={title}
      >
        <span
          className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
            enabled ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </button>
    </article>
  );
}

