import { useState, type ReactNode } from "react";
import { motion } from "motion/react";
import {
  AlertCircle,
  CheckCircle,
  Send,
} from "lucide-react";
import { useApp } from "../context/AppContext";

interface OpportunityForm {
  title: string;
  type: string;
  area: string;
  modality: string;
  duration: string;
  deadline: string;
  vacancies: string;
  description: string;
  objective: string;
  activities: string;
  skills: string;
  benefit: string;
  certification: "sí" | "no";
  hours: string;
  difficulty: string;
}

type FormErrors = Partial<Record<keyof OpportunityForm, string>>;

interface FieldProps {
  label: string;
  field: keyof OpportunityForm;
  form: OpportunityForm;
  errors: FormErrors;
  placeholder?: string;
  type?: "text" | "number" | "date";
  required?: boolean;
  onFieldChange: (field: keyof OpportunityForm, value: string) => void;
}

interface SelectProps {
  label: string;
  field: keyof OpportunityForm;
  options: string[];
  form: OpportunityForm;
  onFieldChange: (field: keyof OpportunityForm, value: string) => void;
}

const INITIAL_FORM: OpportunityForm = {
  title: "",
  type: "Voluntariado",
  area: "Tecnología",
  modality: "Remoto",
  duration: "2 semanas",
  deadline: "",
  vacancies: "1",
  description: "",
  objective: "",
  activities: "",
  skills: "",
  benefit: "",
  certification: "sí",
  hours: "20",
  difficulty: "Intermedio",
};

const TYPE_OPTIONS = [
  "Voluntariado",
  "Micropráctica",
  "Reto",
  "Colaboración",
  "Proyecto",
];

const AREA_OPTIONS = [
  "Tecnología",
  "Marketing",
  "Educación",
  "Diseño",
  "Comunicación",
  "Administración",
  "Impacto social",
];

const MODALITY_OPTIONS = ["Remoto", "Presencial", "Híbrido"];

const DURATION_OPTIONS = [
  "1 semana",
  "2 semanas",
  "3 semanas",
  "1 mes",
  "2 meses",
  "Más de 2 meses",
];

const DIFFICULTY_OPTIONS = ["Básico", "Intermedio", "Avanzado"];

function splitTextList(value: string) {
  return value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

function splitSkills(value: string) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function SectionCard({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-5 rounded-3xl border border-slate-100 bg-white p-6">
      <h2 className="text-base font-bold text-[#0F172A]">{title}</h2>
      {children}
    </section>
  );
}

function FormInput({
  label,
  field,
  form,
  errors,
  placeholder = "",
  type = "text",
  required = false,
  onFieldChange,
}: FieldProps) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-bold text-[#0F172A]">
        {label}
        {required && " *"}
      </label>

      <input
        type={type}
        value={form[field]}
        onChange={(event) => onFieldChange(field, event.target.value)}
        placeholder={placeholder}
        min={type === "number" ? "1" : undefined}
        className={`w-full rounded-xl border bg-[#F8FAFC] px-4 py-3 outline-none transition-all ${
          errors[field]
            ? "border-red-400 focus:ring-2 focus:ring-red-400/20"
            : "border-slate-200 focus:border-[#10B981] focus:ring-2 focus:ring-emerald-500/20"
        }`}
      />

      {errors[field] && (
        <p className="mt-1 text-xs text-red-500">{errors[field]}</p>
      )}
    </div>
  );
}

function FormSelect({
  label,
  field,
  options,
  form,
  onFieldChange,
}: SelectProps) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-bold text-[#0F172A]">
        {label}
      </label>

      <select
        value={form[field]}
        onChange={(event) => onFieldChange(field, event.target.value)}
        className="w-full appearance-none rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-3 outline-none transition-all focus:border-[#10B981] focus:ring-2 focus:ring-emerald-500/20"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}

function FormTextArea({
  label,
  field,
  form,
  errors,
  placeholder,
  rows,
  required = false,
  onFieldChange,
}: {
  label: string;
  field: keyof OpportunityForm;
  form: OpportunityForm;
  errors: FormErrors;
  placeholder: string;
  rows: number;
  required?: boolean;
  onFieldChange: (field: keyof OpportunityForm, value: string) => void;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-bold text-[#0F172A]">
        {label}
        {required && " *"}
      </label>

      <textarea
        rows={rows}
        value={form[field]}
        onChange={(event) => onFieldChange(field, event.target.value)}
        placeholder={placeholder}
        className={`w-full resize-none rounded-xl border bg-[#F8FAFC] px-4 py-3 outline-none transition-all ${
          errors[field]
            ? "border-red-400 focus:ring-2 focus:ring-red-400/20"
            : "border-slate-200 focus:border-[#10B981] focus:ring-2 focus:ring-emerald-500/20"
        }`}
      />

      {errors[field] && (
        <p className="mt-1 text-xs text-red-500">{errors[field]}</p>
      )}
    </div>
  );
}

function PendingValidationMessage() {
  return (
    <div className="rounded-3xl border border-slate-100 bg-white p-8">
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-100">
          <AlertCircle className="h-6 w-6 text-amber-500" />
        </div>

        <div>
          <h2 className="mb-2 text-lg font-bold text-[#0F172A]">
            Organización pendiente de validación
          </h2>

          <p className="leading-7 text-slate-500">
            Tu organización debe ser aprobada por el administrador antes de
            publicar oportunidades.
          </p>
        </div>
      </div>
    </div>
  );
}

function SuccessScreen({
  onCreateAnother,
}: {
  onCreateAnother: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="rounded-3xl border border-slate-100 bg-white p-10 text-center"
    >
      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
        <CheckCircle className="h-8 w-8 text-[#10B981]" />
      </div>

      <h2 className="mb-2 text-xl font-extrabold text-[#0F172A]">
        Oportunidad enviada
      </h2>

      <p className="mx-auto mb-6 max-w-xl leading-7 text-slate-500">
        Tu oportunidad se guardó en TALENTON y quedó pendiente de revisión por
        el administrador.
      </p>

      <button
        type="button"
        onClick={onCreateAnother}
        className="rounded-xl bg-[#10B981] px-6 py-3 font-bold text-white transition-colors hover:bg-[#059669]"
      >
        Publicar otra oportunidad
      </button>
    </motion.div>
  );
}

export function PublishOpportunity() {
  const { user, addOpportunity } = useApp();

  const [form, setForm] = useState<OpportunityForm>(INITIAL_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [sending, setSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const isApproved = user?.orgStatus === "approved";

  const setField = (field: keyof OpportunityForm, value: string) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setErrors((current) => ({
      ...current,
      [field]: "",
    }));
  };

  const validateForm = () => {
    const newErrors: FormErrors = {};
    const today = new Date().toISOString().split("T")[0];

    if (!form.title.trim()) {
      newErrors.title = "Ingresa un título para la oportunidad.";
    }

    if (!form.description.trim()) {
      newErrors.description = "Describe brevemente el proyecto.";
    }

    if (!form.objective.trim()) {
      newErrors.objective = "Indica el objetivo principal.";
    }

    if (!form.activities.trim()) {
      newErrors.activities = "Agrega al menos una actividad.";
    }

    if (!form.skills.trim()) {
      newErrors.skills = "Ingresa al menos una habilidad requerida.";
    }

    if (!form.benefit.trim()) {
      newErrors.benefit = "Indica el beneficio para el participante.";
    }

    if (!form.deadline) {
      newErrors.deadline = "Selecciona la fecha límite.";
    } else if (form.deadline < today) {
      newErrors.deadline = "La fecha límite no puede estar en el pasado.";
    }

    if (!Number.isInteger(Number(form.vacancies)) || Number(form.vacancies) < 1) {
      newErrors.vacancies = "Debe existir al menos una vacante.";
    }

    if (!Number.isInteger(Number(form.hours)) || Number(form.hours) < 1) {
      newErrors.hours = "Ingresa una cantidad válida de horas.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const publishOpportunity = async () => {
    if (!validateForm() || sending) return;

    setSending(true);

    const benefit =
      form.certification === "sí"
        ? `${form.benefit.trim()} Incluye certificación.`
        : form.benefit.trim();

    try {
      const wasSaved = await addOpportunity({
        title: form.title.trim(),
        type: form.type,
        modality: form.modality,
        area: form.area,
        skills: splitSkills(form.skills),
        duration: form.duration,
        vacancies: Number(form.vacancies),
        benefit,
        description: form.description.trim(),
        objective: form.objective.trim(),
        activities: splitTextList(form.activities),
        deadline: form.deadline,
        hours: Number(form.hours),
        difficulty: form.difficulty,
      });

      if (wasSaved) {
        setSubmitted(true);
      }
    } finally {
      setSending(false);
    }
  };

  const createAnotherOpportunity = () => {
    setForm({ ...INITIAL_FORM });
    setErrors({});
    setSubmitted(false);
  };

  if (!isApproved) {
    return <PendingValidationMessage />;
  }

  if (submitted) {
    return <SuccessScreen onCreateAnother={createAnotherOpportunity} />;
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-extrabold text-[#0F172A]">
          Publicar oportunidad
        </h1>

        <p className="text-sm text-slate-500">
          Completa el formulario para enviar tu oportunidad a revisión.
        </p>
      </div>

      <SectionCard title="Información básica">
        <FormInput
          label="Título de la oportunidad"
          field="title"
          form={form}
          errors={errors}
          placeholder="Ej: Desarrollo web para proyecto social"
          required
          onFieldChange={setField}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <FormSelect
            label="Tipo de oportunidad"
            field="type"
            options={TYPE_OPTIONS}
            form={form}
            onFieldChange={setField}
          />

          <FormSelect
            label="Área"
            field="area"
            options={AREA_OPTIONS}
            form={form}
            onFieldChange={setField}
          />

          <FormSelect
            label="Modalidad"
            field="modality"
            options={MODALITY_OPTIONS}
            form={form}
            onFieldChange={setField}
          />

          <FormSelect
            label="Duración"
            field="duration"
            options={DURATION_OPTIONS}
            form={form}
            onFieldChange={setField}
          />

          <FormInput
            label="Número de vacantes"
            field="vacancies"
            form={form}
            errors={errors}
            placeholder="3"
            type="number"
            required
            onFieldChange={setField}
          />

          <FormInput
            label="Fecha límite de postulación"
            field="deadline"
            form={form}
            errors={errors}
            type="date"
            required
            onFieldChange={setField}
          />

          <FormInput
            label="Horas estimadas"
            field="hours"
            form={form}
            errors={errors}
            placeholder="20"
            type="number"
            required
            onFieldChange={setField}
          />

          <FormSelect
            label="Nivel de dificultad"
            field="difficulty"
            options={DIFFICULTY_OPTIONS}
            form={form}
            onFieldChange={setField}
          />

          <div>
            <label className="mb-1.5 block text-sm font-bold text-[#0F172A]">
              ¿Incluye certificación?
            </label>

            <div className="flex gap-2">
              {(["sí", "no"] as const).map((option) => (
                <button
                  type="button"
                  key={option}
                  onClick={() => setField("certification", option)}
                  className={`rounded-xl border px-4 py-2 text-sm font-semibold capitalize transition-all ${
                    form.certification === option
                      ? "border-[#10B981] bg-[#10B981] text-white"
                      : "border-slate-200 text-slate-500 hover:border-[#10B981]"
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Descripción del proyecto">
        <FormTextArea
          label="Descripción"
          field="description"
          form={form}
          errors={errors}
          placeholder="Describe el proyecto, el contexto y lo que buscas..."
          rows={4}
          required
          onFieldChange={setField}
        />

        <FormInput
          label="Objetivo principal"
          field="objective"
          form={form}
          errors={errors}
          placeholder="¿Qué se logrará con esta oportunidad?"
          required
          onFieldChange={setField}
        />

        <FormTextArea
          label="Actividades principales"
          field="activities"
          form={form}
          errors={errors}
          placeholder="Escribe una actividad por línea..."
          rows={4}
          required
          onFieldChange={setField}
        />

        <FormInput
          label="Habilidades requeridas"
          field="skills"
          form={form}
          errors={errors}
          placeholder="HTML, CSS, JavaScript"
          required
          onFieldChange={setField}
        />

        <FormInput
          label="Beneficios para el participante"
          field="benefit"
          form={form}
          errors={errors}
          placeholder="Certificado, experiencia verificable, mentoría..."
          required
          onFieldChange={setField}
        />
      </SectionCard>

      <button
        type="button"
        onClick={publishOpportunity}
        disabled={sending}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#10B981] px-6 py-3 font-bold text-white transition-all hover:-translate-y-0.5 hover:bg-[#059669] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Send className="h-4 w-4" />
        {sending ? "Guardando en Supabase..." : "Enviar para revisión"}
      </button>
    </div>
  );
}

