import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Award,
  CalendarDays,
  FileText,
  GraduationCap,
  ImageIcon,
  LoaderCircle,
  Plus,
  ShieldCheck,
  Trash2,
  Trophy,
  Upload,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useApp } from "../context/AppContext";
import { supabase } from "../lib/supabase";

type AchievementType =
  | "Certificado"
  | "Curso"
  | "Premio"
  | "Reconocimiento"
  | "Proyecto personal";

interface Achievement {
  id: string;
  title: string;
  issuer: string;
  achievementType: AchievementType;
  issuedOn: string | null;
  description: string;
  filePath: string;
  createdAt: string;
}

interface AchievementRow {
  id: string;
  title: string;
  issuer: string;
  achievement_type: AchievementType;
  issued_on: string | null;
  description: string;
  file_path: string;
  created_at: string;
}

const ACHIEVEMENT_TYPES: AchievementType[] = [
  "Certificado",
  "Curso",
  "Premio",
  "Reconocimiento",
  "Proyecto personal",
];

const MAX_FILE_SIZE = 8 * 1024 * 1024;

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

  return "No se pudo completar la acción.";
}

function mapAchievement(row: AchievementRow): Achievement {
  return {
    id: row.id,
    title: row.title,
    issuer: row.issuer,
    achievementType: row.achievement_type,
    issuedOn: row.issued_on,
    description: row.description,
    filePath: row.file_path,
    createdAt: row.created_at,
  };
}

function formatDate(value: string | null) {
  if (!value) return "Fecha no indicada";

  return new Intl.DateTimeFormat("es-PE", {
    month: "long",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

function sanitizeFileName(fileName: string) {
  return fileName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, "-")
    .replace(/-+/g, "-");
}

function isAllowedFile(file: File) {
  const allowedTypes = [
    "application/pdf",
    "image/jpeg",
    "image/png",
    "image/webp",
  ];

  const extension = file.name.split(".").pop()?.toLowerCase();

  return (
    allowedTypes.includes(file.type) ||
    ["pdf", "jpg", "jpeg", "png", "webp"].includes(extension || "")
  );
}

function getAchievementIcon(type: AchievementType) {
  if (type === "Curso") return GraduationCap;
  if (type === "Premio") return Trophy;
  if (type === "Reconocimiento") return ShieldCheck;
  if (type === "Proyecto personal") return Award;

  return FileText;
}

export function StudentAchievements() {
  const { user } = useApp();

  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [issuer, setIssuer] = useState("");
  const [achievementType, setAchievementType] =
    useState<AchievementType>("Certificado");
  const [issuedOn, setIssuedOn] = useState("");
  const [description, setDescription] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [formError, setFormError] = useState("");

  const studentId = user?.id;

  const totalByType = useMemo(() => {
    return achievements.reduce<Record<string, number>>((total, achievement) => {
      total[achievement.achievementType] =
        (total[achievement.achievementType] || 0) + 1;

      return total;
    }, {});
  }, [achievements]);

  const loadAchievements = async () => {
    if (!studentId) {
      setAchievements([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    const { data, error } = await supabase
      .from("student_achievements")
      .select(
        "id, title, issuer, achievement_type, issued_on, description, file_path, created_at"
      )
      .eq("student_id", studentId)
      .order("created_at", { ascending: false });

    if (error) {
      toast.error("No se pudieron cargar tus logros.");
      setLoading(false);
      return;
    }

    const rows = (data || []) as AchievementRow[];

    setAchievements(rows.map(mapAchievement));
    setLoading(false);
  };

  useEffect(() => {
    void loadAchievements();
  }, [studentId]);

  const resetForm = () => {
    setTitle("");
    setIssuer("");
    setAchievementType("Certificado");
    setIssuedOn("");
    setDescription("");
    setSelectedFile(null);
    setFormError("");
  };

  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    resetForm();
  };

  const uploadAchievement = async () => {
    if (!studentId) {
      setFormError("No se encontró una sesión activa.");
      return;
    }

    if (!title.trim() || !issuer.trim()) {
      setFormError("Completa el nombre del logro y la institución emisora.");
      return;
    }

    if (!selectedFile) {
      setFormError("Selecciona el certificado o documento de respaldo.");
      return;
    }

    if (!isAllowedFile(selectedFile)) {
      setFormError("Solo puedes subir PDF, JPG, PNG o WEBP.");
      return;
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      setFormError("El archivo no puede superar los 8 MB.");
      return;
    }

    setSaving(true);
    setFormError("");

    const safeFileName = sanitizeFileName(selectedFile.name);
    const filePath = `${studentId}/${crypto.randomUUID()}-${safeFileName}`;

    try {
      const { error: uploadError } = await supabase.storage
        .from("achievements")
        .upload(filePath, selectedFile, {
          cacheControl: "3600",
          upsert: false,
        });

      if (uploadError) {
        throw uploadError;
      }

      const { error: insertError } = await supabase
        .from("student_achievements")
        .insert({
          student_id: studentId,
          title: title.trim(),
          issuer: issuer.trim(),
          achievement_type: achievementType,
          issued_on: issuedOn || null,
          description: description.trim(),
          file_path: filePath,
        });

      if (insertError) {
        await supabase.storage.from("achievements").remove([filePath]);
        throw insertError;
      }

      toast.success("Logro agregado a tu perfil.");
      closeForm();
      await loadAchievements();
    } catch (error) {
      setFormError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const openFile = async (achievement: Achievement) => {
    const previewWindow = window.open("", "_blank");

    try {
      const { data, error } = await supabase.storage
        .from("achievements")
        .createSignedUrl(achievement.filePath, 600);

      if (error || !data?.signedUrl) {
        throw error || new Error("No se pudo abrir el archivo.");
      }

      if (previewWindow) {
        previewWindow.location.href = data.signedUrl;
        return;
      }

      window.location.href = data.signedUrl;
    } catch (error) {
      previewWindow?.close();
      toast.error(getErrorMessage(error));
    }
  };

  const deleteAchievement = async (achievement: Achievement) => {
    const confirmed = window.confirm(
      `¿Deseas eliminar "${achievement.title}" de tus logros?`
    );

    if (!confirmed) return;

    setDeletingId(achievement.id);

    try {
      const { error: storageError } = await supabase.storage
        .from("achievements")
        .remove([achievement.filePath]);

      if (storageError) {
        throw storageError;
      }

      const { error: databaseError } = await supabase
        .from("student_achievements")
        .delete()
        .eq("id", achievement.id);

      if (databaseError) {
        throw databaseError;
      }

      setAchievements((current) =>
        current.filter((item) => item.id !== achievement.id)
      );

      toast.success("Logro eliminado.");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F172A]">
            Mis logros
          </h1>

          <p className="mt-1 text-sm leading-6 text-slate-500">
            Agrega certificados externos, cursos, premios y reconocimientos
            para destacar tu perfil ante las organizaciones.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowForm(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-bold text-white transition-all hover:-translate-y-0.5 hover:bg-[#1D4ED8] hover:shadow-md"
        >
          <Plus className="h-4 w-4" />
          Agregar logro
        </button>
      </section>

      <section className="rounded-3xl border border-blue-100 bg-blue-50 p-5">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#2563EB]" />

          <div>
            <h2 className="font-bold text-[#0F172A]">
              Refuerza tu postulación
            </h2>

            <p className="mt-1 text-sm leading-6 text-slate-600">
              Las organizaciones podrán revisar estos logros cuando evalúen una
              postulación tuya. Sube solo documentos verdaderos y relacionados
              con tu formación o experiencia.
            </p>
          </div>
        </div>
      </section>

      {!loading && achievements.length > 0 && (
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {ACHIEVEMENT_TYPES.map((type) => (
            <div
              key={type}
              className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm"
            >
              <p className="text-2xl font-extrabold text-[#0F172A]">
                {totalByType[type] || 0}
              </p>

              <p className="mt-1 text-xs font-semibold text-slate-500">
                {type}
              </p>
            </div>
          ))}
        </section>
      )}

      {loading ? (
        <div className="flex min-h-[320px] items-center justify-center">
          <LoaderCircle className="h-8 w-8 animate-spin text-[#2563EB]" />
        </div>
      ) : achievements.length === 0 ? (
        <section className="rounded-3xl border border-dashed border-slate-200 bg-white p-10 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50">
            <Award className="h-7 w-7 text-[#2563EB]" />
          </div>

          <h2 className="text-lg font-extrabold text-[#0F172A]">
            Aún no agregaste logros
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            Sube certificados de cursos, talleres, premios o proyectos para
            fortalecer tu perfil profesional.
          </p>

          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#1D4ED8]"
          >
            <Upload className="h-4 w-4" />
            Subir mi primer logro
          </button>
        </section>
      ) : (
        <section className="grid gap-4 md:grid-cols-2">
          {achievements.map((achievement) => {
            const Icon = getAchievementIcon(achievement.achievementType);
            const deleting = deletingId === achievement.id;

            return (
              <article
                key={achievement.id}
                className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-50">
                      <Icon className="h-5 w-5 text-[#2563EB]" />
                    </div>

                    <div className="min-w-0">
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
                        {achievement.achievementType}
                      </span>

                      <h2 className="mt-2 truncate font-extrabold text-[#0F172A]">
                        {achievement.title}
                      </h2>

                      <p className="mt-1 text-sm text-slate-500">
                        {achievement.issuer}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => void deleteAchievement(achievement)}
                    disabled={deleting}
                    className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-500 disabled:opacity-50"
                    aria-label={`Eliminar ${achievement.title}`}
                  >
                    {deleting ? (
                      <LoaderCircle className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                  </button>
                </div>

                {achievement.issuedOn && (
                  <p className="mt-4 flex items-center gap-2 text-xs text-slate-500">
                    <CalendarDays className="h-3.5 w-3.5" />
                    Emitido en {formatDate(achievement.issuedOn)}
                  </p>
                )}

                {achievement.description && (
                  <p className="mt-3 text-sm leading-6 text-slate-600">
                    {achievement.description}
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => void openFile(achievement)}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-bold text-[#2563EB] transition-colors hover:bg-blue-100"
                >
                  <FileText className="h-4 w-4" />
                  Ver comprobante
                </button>
              </article>
            );
          })}
        </section>
      )}

      {showForm && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={closeForm}
        >
          <section
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-extrabold text-[#0F172A]">
                  Agregar logro
                </h2>

                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Completa los datos y adjunta el archivo que respalda este
                  logro.
                </p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                disabled={saving}
                className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
                aria-label="Cerrar formulario"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <Field
                label="Nombre del logro *"
                value={title}
                onChange={(value) => {
                  setTitle(value);
                  setFormError("");
                }}
                placeholder="Ejemplo: Curso de React Avanzado"
              />

              <Field
                label="Institución emisora *"
                value={issuer}
                onChange={(value) => {
                  setIssuer(value);
                  setFormError("");
                }}
                placeholder="Ejemplo: Google, Coursera, UCH"
              />

              <div>
                <label className="mb-1.5 block text-sm font-bold text-[#0F172A]">
                  Tipo de logro
                </label>

                <select
                  value={achievementType}
                  onChange={(event) =>
                    setAchievementType(event.target.value as AchievementType)
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition-all focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/20"
                >
                  {ACHIEVEMENT_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-bold text-[#0F172A]">
                  Fecha de emisión
                </label>

                <input
                  type="date"
                  value={issuedOn}
                  onChange={(event) => setIssuedOn(event.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition-all focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="mb-1.5 block text-sm font-bold text-[#0F172A]">
                Descripción breve
              </label>

              <textarea
                rows={4}
                maxLength={500}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Describe qué aprendiste, lograste o desarrollaste."
                className="w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition-all focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/20"
              />

              <p className="mt-1 text-right text-xs text-slate-400">
                {description.length}/500
              </p>
            </div>

            <div className="mt-4">
              <label className="mb-1.5 block text-sm font-bold text-[#0F172A]">
                Comprobante *
              </label>

              <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4 transition-colors hover:border-blue-300 hover:bg-blue-50">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white">
                  {selectedFile?.type.startsWith("image/") ? (
                    <ImageIcon className="h-5 w-5 text-[#2563EB]" />
                  ) : (
                    <FileText className="h-5 w-5 text-[#2563EB]" />
                  )}
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[#0F172A]">
                    {selectedFile
                      ? selectedFile.name
                      : "Selecciona un archivo PDF o imagen"}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    PDF, JPG, PNG o WEBP · máximo 8 MB
                  </p>
                </div>

                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(event) => {
                    setSelectedFile(event.target.files?.[0] || null);
                    setFormError("");
                  }}
                />
              </label>
            </div>

            {formError && (
              <div className="mt-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />

                <p className="text-sm text-red-600">{formError}</p>
              </div>
            )}

            <div className="mt-6 flex gap-3 border-t border-slate-100 pt-5">
              <button
                type="button"
                onClick={closeForm}
                disabled={saving}
                className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-bold text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={() => void uploadAchievement()}
                disabled={saving}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#2563EB] py-3 text-sm font-bold text-white transition-colors hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}

                {saving ? "Subiendo..." : "Guardar logro"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

function Field({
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
    <div>
      <label className="mb-1.5 block text-sm font-bold text-[#0F172A]">
        {label}
      </label>

      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition-all focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/20"
      />
    </div>
  );
}