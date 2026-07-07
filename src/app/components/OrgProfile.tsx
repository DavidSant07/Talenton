import { useEffect, useState } from "react";
import {
  AlertCircle,
  Building2,
  CheckCircle,
  FileText,
  LoaderCircle,
  Mail,
  Save,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { useApp } from "../context/AppContext";
import { supabase } from "../lib/supabase";

interface OrganizationForm {
  name: string;
  organizationType: string;
  responsibleName: string;
  description: string;
  status: string;
}

const EMPTY_FORM: OrganizationForm = {
  name: "",
  organizationType: "ONG",
  responsibleName: "",
  description: "",
  status: "pending",
};

const ORGANIZATION_TYPES = [
  "ONG",
  "Empresa",
  "Startup",
  "Emprendimiento",
  "Comunidad",
  "Organización estudiantil",
  "Proyecto social",
];

function getStatusInfo(status: string) {
  if (status === "approved") {
    return {
      label: "Organización validada",
      description:
        "Tu organización está aprobada y puede publicar oportunidades.",
      color: "text-emerald-700",
      background: "bg-emerald-50 border-emerald-200",
      icon: CheckCircle,
      iconColor: "text-emerald-500",
    };
  }

  if (status === "rejected") {
    return {
      label: "Registro rechazado",
      description:
        "Comunícate con el administrador para conocer el motivo de la observación.",
      color: "text-red-700",
      background: "bg-red-50 border-red-200",
      icon: AlertCircle,
      iconColor: "text-red-500",
    };
  }

  return {
    label: "Validación pendiente",
    description:
      "El administrador debe revisar tu organización antes de habilitar publicaciones.",
    color: "text-amber-800",
    background: "bg-amber-50 border-amber-200",
    icon: ShieldCheck,
    iconColor: "text-amber-500",
  };
}

function getErrorMessage(error: unknown) {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  return "No se pudieron guardar los cambios.";
}

export function OrgProfile() {
  const { user } = useApp();

  const [form, setForm] = useState<OrganizationForm>(EMPTY_FORM);
  const [organizationId, setOrganizationId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    const userId = user?.id;

    if (!userId) {
      setLoading(false);
      return;
    }

    let active = true;

    const loadOrganization = async () => {
      setLoading(true);
      setLoadError("");

      const { data, error } = await supabase
        .from("organizations")
        .select(
          "id, name, organization_type, responsible_name, description, status"
        )
        .eq("owner_id", userId)
        .maybeSingle();

      if (!active) return;

      if (error) {
        setLoadError("No se pudieron cargar los datos de la organización.");
        setLoading(false);
        return;
      }

      if (!data) {
        setLoadError("No se encontró una organización asociada a esta cuenta.");
        setLoading(false);
        return;
      }

      setOrganizationId(data.id);
      setForm({
        name: data.name || "",
        organizationType: data.organization_type || "ONG",
        responsibleName: data.responsible_name || "",
        description: data.description || "",
        status: data.status || "pending",
      });

      setLoading(false);
    };

    void loadOrganization();

    return () => {
      active = false;
    };
  }, [user?.id]);

  const updateField = (
    field: keyof OrganizationForm,
    value: string
  ) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const saveChanges = async () => {
    if (!organizationId || !user?.id) return;

    if (!form.name.trim()) {
      toast.error("Ingresa el nombre de la organización.");
      return;
    }

    if (!form.responsibleName.trim()) {
      toast.error("Ingresa la persona responsable.");
      return;
    }

    setSaving(true);

    try {
      const { error: organizationError } = await supabase
        .from("organizations")
        .update({
          name: form.name.trim(),
          organization_type: form.organizationType,
          responsible_name: form.responsibleName.trim(),
          description: form.description.trim(),
        })
        .eq("id", organizationId);

      if (organizationError) {
        throw organizationError;
      }

      const { error: profileError } = await supabase
        .from("profiles")
        .update({
          full_name: form.name.trim(),
        })
        .eq("id", user.id);

      if (profileError) {
        console.warn(
          "La organización se actualizó, pero no se pudo actualizar el nombre del perfil.",
          profileError
        );
      }

      toast.success("Datos de la organización actualizados.");

      window.setTimeout(() => {
        window.location.reload();
      }, 700);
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
          No se pudo cargar la organización
        </h2>
        <p className="mt-2 text-sm text-red-600">{loadError}</p>
      </section>
    );
  }

  const statusInfo = getStatusInfo(form.status);
  const StatusIcon = statusInfo.icon;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <section>
        <h2 className="text-2xl font-extrabold text-[#0F172A]">
          Mi organización
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Mantén actualizados los datos visibles para estudiantes y el equipo
          administrador.
        </p>
      </section>

      <section
        className={`flex items-start gap-3 rounded-2xl border p-4 ${statusInfo.background}`}
      >
        <StatusIcon
          className={`mt-0.5 h-5 w-5 shrink-0 ${statusInfo.iconColor}`}
        />

        <div>
          <h3 className={`font-bold ${statusInfo.color}`}>
            {statusInfo.label}
          </h3>
          <p className={`mt-1 text-sm leading-6 ${statusInfo.color}`}>
            {statusInfo.description}
          </p>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100">
            <Building2 className="h-5 w-5 text-[#10B981]" />
          </div>

          <div>
            <h3 className="font-bold text-[#0F172A]">
              Información institucional
            </h3>
            <p className="text-sm text-slate-500">
              Estos datos identifican a tu organización dentro de TALENTON.
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <FormField
            label="Nombre de la organización *"
            value={form.name}
            placeholder="Nombre de tu organización"
            icon={Building2}
            onChange={(value) => updateField("name", value)}
          />

          <SelectField
            label="Tipo de organización"
            value={form.organizationType}
            onChange={(value) => updateField("organizationType", value)}
          />

          <FormField
            label="Persona responsable *"
            value={form.responsibleName}
            placeholder="Nombre de la persona responsable"
            icon={UserRound}
            onChange={(value) => updateField("responsibleName", value)}
          />

          <ReadOnlyField
            label="Correo de acceso"
            value={user?.email || "No disponible"}
            icon={Mail}
          />
        </div>

        <div className="mt-5">
          <label className="mb-1.5 flex items-center gap-2 text-sm font-bold text-[#0F172A]">
            <FileText className="h-4 w-4 text-slate-400" />
            Descripción de la organización
          </label>

          <textarea
            rows={5}
            maxLength={600}
            value={form.description}
            onChange={(event) =>
              updateField("description", event.target.value)
            }
            placeholder="Describe brevemente qué hace tu organización, a quién ayuda y qué tipo de proyectos desarrolla."
            className="w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition-all focus:border-[#10B981] focus:ring-2 focus:ring-emerald-500/20"
          />

          <p className="mt-1 text-right text-xs text-slate-400">
            {form.description.length}/600 caracteres
          </p>
        </div>

        <div className="mt-6 flex justify-end border-t border-slate-100 pt-5">
          <button
            type="button"
            onClick={saveChanges}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#10B981] px-5 py-3 text-sm font-bold text-white transition-all hover:-translate-y-0.5 hover:bg-[#059669] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}

            {saving ? "Guardando..." : "Guardar cambios"}
          </button>
        </div>
      </section>
    </div>
  );
}

function FormField({
  label,
  value,
  placeholder,
  icon: Icon,
  onChange,
}: {
  label: string;
  value: string;
  placeholder: string;
  icon: typeof Building2;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-bold text-[#0F172A]">
        {label}
      </label>

      <div className="relative">
        <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

        <input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none transition-all focus:border-[#10B981] focus:ring-2 focus:ring-emerald-500/20"
        />
      </div>
    </div>
  );
}

function ReadOnlyField({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: typeof Mail;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-bold text-[#0F172A]">
        {label}
      </label>

      <div className="relative">
        <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

        <input
          value={value}
          readOnly
          className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-500 outline-none"
        />
      </div>
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-bold text-[#0F172A]">
        {label}
      </label>

      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition-all focus:border-[#10B981] focus:ring-2 focus:ring-emerald-500/20"
      >
        {ORGANIZATION_TYPES.map((type) => (
          <option key={type} value={type}>
            {type}
          </option>
        ))}
      </select>
    </div>
  );
}
