import { useEffect, useState } from "react";
import {
  AlertCircle,
  Bell,
  CheckCircle2,
  Clock3,
  LoaderCircle,
  Mail,
  Save,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { useApp } from "../context/AppContext";
import { supabase } from "../lib/supabase";

interface OrganizationPreferences {
  receiveApplicationNotifications: boolean;
  receiveReviewNotifications: boolean;
}

const DEFAULT_PREFERENCES: OrganizationPreferences = {
  receiveApplicationNotifications: true,
  receiveReviewNotifications: true,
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

function getOrganizationStatus(status: string) {
  if (status === "approved") {
    return {
      label: "Organización validada",
      description:
        "Tu organización está aprobada y puede gestionar oportunidades en TALENTON.",
      icon: CheckCircle2,
      cardClass: "border-emerald-200 bg-emerald-50",
      iconClass: "bg-emerald-100 text-[#10B981]",
      titleClass: "text-emerald-800",
      textClass: "text-emerald-700",
    };
  }

  if (status === "rejected") {
    return {
      label: "Validación con observaciones",
      description:
        "Tu organización requiere ajustes antes de volver a ser validada.",
      icon: XCircle,
      cardClass: "border-red-200 bg-red-50",
      iconClass: "bg-red-100 text-red-500",
      titleClass: "text-red-800",
      textClass: "text-red-700",
    };
  }

  return {
    label: "Organización en revisión",
    description:
      "El equipo administrador está revisando la información de tu organización.",
    icon: Clock3,
    cardClass: "border-amber-200 bg-amber-50",
    iconClass: "bg-amber-100 text-amber-600",
    titleClass: "text-amber-900",
    textClass: "text-amber-800",
  };
}

export function OrgSettings() {
  const { user } = useApp();

  const [preferences, setPreferences] =
    useState<OrganizationPreferences>(DEFAULT_PREFERENCES);

  const [organizationName, setOrganizationName] = useState("");
  const [organizationStatus, setOrganizationStatus] = useState("pending");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    const ownerId = user?.id;

    if (!ownerId) {
      setLoading(false);
      return;
    }

    let active = true;

    const loadSettings = async () => {
      setLoading(true);
      setLoadError("");

      const [preferencesResponse, organizationResponse] = await Promise.all([
        supabase
          .from("organization_preferences")
          .select(
            "receive_application_notifications, receive_review_notifications"
          )
          .eq("owner_id", ownerId)
          .maybeSingle(),

        supabase
          .from("organizations")
          .select("name, status")
          .eq("owner_id", ownerId)
          .maybeSingle(),
      ]);

      if (!active) return;

      if (preferencesResponse.error || organizationResponse.error) {
        setLoadError("No se pudo cargar la configuración de la organización.");
        setLoading(false);
        return;
      }

      if (preferencesResponse.data) {
        setPreferences({
          receiveApplicationNotifications:
            preferencesResponse.data.receive_application_notifications ?? true,
          receiveReviewNotifications:
            preferencesResponse.data.receive_review_notifications ?? true,
        });
      }

      if (organizationResponse.data) {
        setOrganizationName(organizationResponse.data.name ?? "");
        setOrganizationStatus(organizationResponse.data.status ?? "pending");
      }

      setLoading(false);
    };

    void loadSettings();

    return () => {
      active = false;
    };
  }, [user?.id]);

  const savePreferences = async () => {
    if (!user?.id) return;

    setSaving(true);

    try {
      const { error } = await supabase
        .from("organization_preferences")
        .upsert(
          {
            owner_id: user.id,
            receive_application_notifications:
              preferences.receiveApplicationNotifications,
            receive_review_notifications: preferences.receiveReviewNotifications,
          },
          {
            onConflict: "owner_id",
          }
        );

      if (error) {
        throw error;
      }

      toast.success("Preferencias de notificaciones actualizadas.");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[360px] items-center justify-center">
        <LoaderCircle className="h-7 w-7 animate-spin text-[#10B981]" />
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

  const statusInfo = getOrganizationStatus(organizationStatus);
  const StatusIcon = statusInfo.icon;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <section>
        <h2 className="text-2xl font-extrabold text-[#0F172A]">
          Configuración
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Gestiona las preferencias de tu organización.
        </p>
      </section>

      <section className={`rounded-3xl border p-6 ${statusInfo.cardClass}`}>
        <div className="flex items-start gap-3">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${statusInfo.iconClass}`}
          >
            <StatusIcon className="h-5 w-5" />
          </div>

          <div>
            <h3 className={`font-bold ${statusInfo.titleClass}`}>
              {statusInfo.label}
            </h3>

            <p className={`mt-1 text-sm leading-6 ${statusInfo.textClass}`}>
              {statusInfo.description}
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50">
            <Mail className="h-5 w-5 text-[#2563EB]" />
          </div>

          <div>
            <h3 className="font-bold text-[#0F172A]">Cuenta de acceso</h3>

            <p className="mt-1 text-sm leading-6 text-slate-500">
              Este correo identifica la cuenta que administra
              {organizationName ? ` ${organizationName}` : " tu organización"}.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
          {user?.email || "Correo no disponible"}
        </div>

        <p className="mt-2 text-xs leading-5 text-slate-400">
          Las opciones de acceso y recuperación de cuenta se gestionarán desde
          el inicio de sesión.
        </p>
      </section>

      <section className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100">
            <Bell className="h-5 w-5 text-[#10B981]" />
          </div>

          <div>
            <h3 className="font-bold text-[#0F172A]">
              Preferencias de notificaciones
            </h3>

            <p className="mt-1 text-sm leading-6 text-slate-500">
              Decide qué cambios importantes deseas recibir en la campana de
              notificaciones.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <NotificationToggle
            title="Nuevas postulaciones"
            description="Recibe una alerta cuando un estudiante se postule a una de tus oportunidades."
            enabled={preferences.receiveApplicationNotifications}
            onToggle={() =>
              setPreferences((current) => ({
                ...current,
                receiveApplicationNotifications:
                  !current.receiveApplicationNotifications,
              }))
            }
          />

          <NotificationToggle
            title="Revisión de oportunidades"
            description="Recibe una alerta cuando el administrador apruebe una oportunidad o solicite ajustes."
            enabled={preferences.receiveReviewNotifications}
            onToggle={() =>
              setPreferences((current) => ({
                ...current,
                receiveReviewNotifications:
                  !current.receiveReviewNotifications,
              }))
            }
          />
        </div>

        <div className="mt-6 flex justify-end border-t border-slate-100 pt-5">
          <button
            type="button"
            onClick={() => void savePreferences()}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#10B981] px-5 py-3 text-sm font-bold text-white transition-all hover:-translate-y-0.5 hover:bg-[#059669] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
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
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100">
            <ShieldCheck className="h-5 w-5 text-slate-600" />
          </div>

          <div>
            <h3 className="font-bold text-[#0F172A]">
              Gestión responsable
            </h3>

            <p className="mt-1 text-sm leading-6 text-slate-500">
              Mantén actualizada la información de tus oportunidades y revisa
              las postulaciones con transparencia para ofrecer una mejor
              experiencia a los talentos.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

function NotificationToggle({
  title,
  description,
  enabled,
  onToggle,
}: {
  title: string;
  description: string;
  enabled: boolean;
  onToggle: () => void;
}) {
  return (
    <article className="flex flex-col gap-4 rounded-2xl border border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h4 className="font-bold text-[#0F172A]">{title}</h4>

        <p className="mt-1 text-sm leading-6 text-slate-500">
          {description}
        </p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        onClick={onToggle}
        className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
          enabled ? "bg-[#10B981]" : "bg-slate-300"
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

