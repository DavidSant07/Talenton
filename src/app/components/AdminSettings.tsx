import { useEffect, useState } from "react";
import {
  AlertCircle,
  Check,
  LoaderCircle,
  Mail,
  Save,
  Settings2,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";
import { useApp } from "../context/AppContext";
import { supabase } from "../lib/supabase";

interface PlatformSettings {
  platform_name: string;
  support_email: string | null;
  allow_student_registration: boolean;
  allow_org_registration: boolean;
  maintenance_mode: boolean;
  updated_at: string;
}

const INITIAL_SETTINGS: PlatformSettings = {
  platform_name: "TALENTON",
  support_email: "",
  allow_student_registration: true,
  allow_org_registration: true,
  maintenance_mode: false,
  updated_at: "",
};

function Toggle({
  title,
  description,
  checked,
  disabled,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  disabled: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <article className="flex items-center justify-between gap-5 rounded-2xl border border-slate-100 bg-white p-5">
      <div>
        <h3 className="font-bold text-[#0F172A]">{title}</h3>
        <p className="mt-1 text-sm leading-6 text-slate-500">{description}</p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative h-7 w-12 shrink-0 rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
          checked ? "bg-[#2563EB]" : "bg-slate-200"
        }`}
      >
        <span
          className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
            checked ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </button>
    </article>
  );
}

function formatDate(value: string) {
  if (!value) return "Sin cambios registrados";

  return new Intl.DateTimeFormat("es-PE", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function isValidEmail(value: string) {
  if (!value.trim()) return true;

  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function AdminSettings() {
  const { user } = useApp();

  const [settings, setSettings] =
    useState<PlatformSettings>(INITIAL_SETTINGS);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadSettings = async () => {
      setLoading(true);

      const { data, error: loadError } = await supabase
        .from("platform_settings")
        .select(
          "platform_name, support_email, allow_student_registration, allow_org_registration, maintenance_mode, updated_at"
        )
        .eq("id", true)
        .maybeSingle();

      if (!active) return;

      if (loadError || !data) {
        setError("No se pudo cargar la configuración de la plataforma.");
        setLoading(false);
        return;
      }

      setSettings(data as PlatformSettings);
      setLoading(false);
    };

    void loadSettings();

    return () => {
      active = false;
    };
  }, []);

  const updateSetting = <K extends keyof PlatformSettings>(
    field: K,
    value: PlatformSettings[K]
  ) => {
    setSettings((current) => ({
      ...current,
      [field]: value,
    }));

    setError("");
  };

  const saveSettings = async () => {
    if (!user || saving) return;

    if (!settings.platform_name.trim()) {
      setError("Ingresa el nombre de la plataforma.");
      return;
    }

    if (!isValidEmail(settings.support_email || "")) {
      setError("Ingresa un correo de soporte válido.");
      return;
    }

    setSaving(true);
    setError("");

    const { data, error: updateError } = await supabase
      .from("platform_settings")
      .update({
        platform_name: settings.platform_name.trim(),
        support_email: settings.support_email?.trim() || null,
        allow_student_registration: settings.allow_student_registration,
        allow_org_registration: settings.allow_org_registration,
        maintenance_mode: settings.maintenance_mode,
        updated_by: user.id,
      })
      .eq("id", true)
      .select(
        "platform_name, support_email, allow_student_registration, allow_org_registration, maintenance_mode, updated_at"
      )
      .maybeSingle();

    if (updateError || !data) {
      console.error(updateError);
      setError("No se pudieron guardar los cambios.");
      toast.error("No se pudieron guardar los cambios.");
      setSaving(false);
      return;
    }

    setSettings(data as PlatformSettings);
    setSaving(false);
    toast.success("Configuración guardada correctamente.");
  };

  if (loading) {
    return (
      <div className="flex min-h-[420px] items-center justify-center">
        <LoaderCircle className="h-7 w-7 animate-spin text-[#2563EB]" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-xl font-extrabold text-[#0F172A]">
          Configuración de la plataforma
        </h1>

        <p className="text-sm text-slate-500">
          Administra los parámetros generales de TALENTON.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          <AlertCircle className="h-5 w-5 shrink-0" />
          {error}
        </div>
      )}

      <section className="space-y-4 rounded-3xl border border-slate-100 bg-white p-6">
        <div className="flex items-center gap-2">
          <Settings2 className="h-5 w-5 text-[#2563EB]" />
          <h2 className="font-bold text-[#0F172A]">
            Información general
          </h2>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-bold text-[#0F172A]">
            Nombre de la plataforma
          </label>

          <input
            type="text"
            value={settings.platform_name}
            onChange={(event) =>
              updateSetting("platform_name", event.target.value)
            }
            placeholder="TALENTON"
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition-all focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <div>
          <label className="mb-1.5 flex items-center gap-1 text-sm font-bold text-[#0F172A]">
            <Mail className="h-4 w-4 text-slate-400" />
            Correo de soporte
          </label>

          <input
            type="email"
            value={settings.support_email || ""}
            onChange={(event) =>
              updateSetting("support_email", event.target.value)
            }
            placeholder="soporte@talenton.com"
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition-all focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Check className="h-5 w-5 text-[#10B981]" />
          <h2 className="font-bold text-[#0F172A]">
            Registro de usuarios
          </h2>
        </div>

        <Toggle
          title="Permitir registro de estudiantes"
          description="Los nuevos estudiantes podrán crear una cuenta desde TALENTON."
          checked={settings.allow_student_registration}
          disabled={saving}
          onChange={(value) =>
            updateSetting("allow_student_registration", value)
          }
        />

        <Toggle
          title="Permitir registro de organizaciones"
          description="Las organizaciones podrán enviar su solicitud de registro."
          checked={settings.allow_org_registration}
          disabled={saving}
          onChange={(value) =>
            updateSetting("allow_org_registration", value)
          }
        />
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Wrench className="h-5 w-5 text-amber-500" />
          <h2 className="font-bold text-[#0F172A]">
            Estado de la plataforma
          </h2>
        </div>

        <Toggle
          title="Modo mantenimiento"
          description="Guarda el estado de mantenimiento. En el siguiente paso lo conectaremos para bloquear temporalmente el acceso público."
          checked={settings.maintenance_mode}
          disabled={saving}
          onChange={(value) => updateSetting("maintenance_mode", value)}
        />
      </section>

      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-100 bg-white p-5 sm:flex-row sm:items-center">
        <p className="text-xs leading-5 text-slate-400">
          Última actualización: {formatDate(settings.updated_at)}
        </p>

        <button
          type="button"
          onClick={() => void saveSettings()}
          disabled={saving}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? (
            <LoaderCircle className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}

          {saving ? "Guardando..." : "Guardar configuración"}
        </button>
      </div>
    </div>
  );
}
