import { useEffect, useState } from "react";
import {
  AlertCircle,
  LoaderCircle,
  Save,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "../lib/supabase";

interface OpportunityForm {
  title: string;
  category: string;
  opportunityType: string;
  modality: string;
  location: string;
  area: string;
  vacancies: string;
  hours: string;
  deadline: string;
  skills: string;
  benefit: string;
  description: string;
}

const EMPTY_FORM: OpportunityForm = {
  title: "",
  category: "",
  opportunityType: "",
  modality: "",
  location: "",
  area: "",
  vacancies: "1",
  hours: "0",
  deadline: "",
  skills: "",
  benefit: "",
  description: "",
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

  return "No se pudieron guardar los cambios.";
}

export function EditOpportunityModal({
  opportunityId,
  onClose,
  onSaved,
}: {
  opportunityId: string;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState<OpportunityForm>(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let active = true;

    const loadOpportunity = async () => {
      const { data, error } = await supabase
        .from("opportunities")
        .select(
          "title, category, opportunity_type, modality, location, area, vacancies, hours, deadline, skills, benefit, description"
        )
        .eq("id", opportunityId)
        .maybeSingle();

      if (!active) return;

      if (error || !data) {
        setLoadError(
          error?.message ||
            "No se pudo cargar la información de la oportunidad."
        );
        setLoading(false);
        return;
      }

      setForm({
        title: data.title || "",
        category: data.category || "",
        opportunityType: data.opportunity_type || "",
        modality: data.modality || "",
        location: data.location || "",
        area: data.area || "",
        vacancies: String(data.vacancies || 1),
        hours: String(data.hours || 0),
        deadline: data.deadline || "",
        skills: Array.isArray(data.skills) ? data.skills.join(", ") : "",
        benefit: data.benefit || "",
        description: data.description || "",
      });

      setLoading(false);
    };

    void loadOpportunity();

    return () => {
      active = false;
    };
  }, [opportunityId]);

  const updateField = (
    field: keyof OpportunityForm,
    value: string
  ) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const saveChanges = async () => {
    if (!form.title.trim()) {
      toast.error("Ingresa un título para la oportunidad.");
      return;
    }

    if (!form.area.trim()) {
      toast.error("Ingresa el área de la oportunidad.");
      return;
    }

    if (!form.description.trim()) {
      toast.error("Ingresa una descripción.");
      return;
    }

    if (Number(form.vacancies) < 1) {
      toast.error("Las vacantes deben ser mayores a cero.");
      return;
    }

    if (Number(form.hours) < 0) {
      toast.error("Las horas no pueden ser negativas.");
      return;
    }

    setSaving(true);

    try {
      const skills = form.skills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean);

      const { error } = await supabase
        .from("opportunities")
        .update({
          title: form.title.trim(),
          category: form.category.trim(),
          opportunity_type: form.opportunityType.trim(),
          modality: form.modality.trim(),
          location: form.location.trim(),
          area: form.area.trim(),
          vacancies: Number(form.vacancies),
          hours: Number(form.hours),
          deadline: form.deadline || null,
          skills,
          benefit: form.benefit.trim(),
          description: form.description.trim(),
          status: "pending",
        })
        .eq("id", opportunityId);

      if (error) {
        throw error;
      }

      toast.success(
        "Cambios guardados. La oportunidad fue enviada nuevamente a revisión."
      );

      onSaved();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
      <section className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-start justify-between border-b border-slate-100 bg-white p-6">
          <div>
            <h2 className="text-xl font-extrabold text-[#0F172A]">
              Editar oportunidad
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Al guardar, la oportunidad quedará pendiente de aprobación.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            aria-label="Cerrar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {loading ? (
          <div className="flex min-h-[360px] items-center justify-center">
            <LoaderCircle className="h-7 w-7 animate-spin text-[#10B981]" />
          </div>
        ) : loadError ? (
          <div className="p-8 text-center">
            <AlertCircle className="mx-auto mb-3 h-9 w-9 text-red-500" />
            <p className="text-sm text-red-600">{loadError}</p>
          </div>
        ) : (
          <>
            <div className="grid gap-5 p-6 md:grid-cols-2">
              <FormField
                label="Título de la oportunidad *"
                value={form.title}
                onChange={(value) => updateField("title", value)}
                placeholder="Ejemplo: Diseño de campaña digital"
                wide
              />

              <FormField
                label="Categoría"
                value={form.category}
                onChange={(value) => updateField("category", value)}
                placeholder="Ejemplo: Voluntariado"
              />

              <FormField
                label="Tipo de oportunidad"
                value={form.opportunityType}
                onChange={(value) => updateField("opportunityType", value)}
                placeholder="Ejemplo: Micropráctica"
              />

              <FormField
                label="Modalidad"
                value={form.modality}
                onChange={(value) => updateField("modality", value)}
                placeholder="Ejemplo: Remoto"
              />

              <FormField
                label="Área *"
                value={form.area}
                onChange={(value) => updateField("area", value)}
                placeholder="Ejemplo: Marketing"
              />

              <FormField
                label="Ubicación"
                value={form.location}
                onChange={(value) => updateField("location", value)}
                placeholder="Ejemplo: Lima, Perú"
              />

              <FormField
                label="Vacantes *"
                value={form.vacancies}
                onChange={(value) => updateField("vacancies", value)}
                type="number"
                placeholder="1"
              />

              <FormField
                label="Horas estimadas"
                value={form.hours}
                onChange={(value) => updateField("hours", value)}
                type="number"
                placeholder="20"
              />

              <FormField
                label="Fecha límite"
                value={form.deadline}
                onChange={(value) => updateField("deadline", value)}
                type="date"
                placeholder=""
              />

              <FormField
                label="Beneficio"
                value={form.benefit}
                onChange={(value) => updateField("benefit", value)}
                placeholder="Ejemplo: Certificado"
              />

              <FormField
                label="Habilidades requeridas"
                value={form.skills}
                onChange={(value) => updateField("skills", value)}
                placeholder="Ejemplo: Figma, Canva, Redes sociales"
                wide
              />

              <TextAreaField
                label="Descripción *"
                value={form.description}
                onChange={(value) => updateField("description", value)}
                placeholder="Describe las actividades y el propósito de la oportunidad."
              />
            </div>

            <div className="sticky bottom-0 flex justify-end gap-3 border-t border-slate-100 bg-white p-5">
              <button
                type="button"
                onClick={onClose}
                disabled={saving}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-60"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={() => void saveChanges()}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-[#10B981] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#059669] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}

                {saving ? "Guardando..." : "Guardar y enviar a revisión"}
              </button>
            </div>
          </>
        )}
      </section>
    </div>
  );
}

function FormField({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  wide = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  type?: string;
  wide?: boolean;
}) {
  return (
    <div className={wide ? "md:col-span-2" : ""}>
      <label className="mb-1.5 block text-sm font-bold text-[#0F172A]">
        {label}
      </label>

      <input
        type={type}
        min={type === "number" ? "0" : undefined}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition-all focus:border-[#10B981] focus:ring-2 focus:ring-emerald-500/20"
      />
    </div>
  );
}

function TextAreaField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <div className="md:col-span-2">
      <label className="mb-1.5 block text-sm font-bold text-[#0F172A]">
        {label}
      </label>

      <textarea
        rows={5}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition-all focus:border-[#10B981] focus:ring-2 focus:ring-emerald-500/20"
      />
    </div>
  );
}

