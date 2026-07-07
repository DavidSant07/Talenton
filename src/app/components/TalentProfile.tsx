import {
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type ReactNode,
} from "react";
import { motion } from "motion/react";
import {
  AlertCircle,
  BookOpen,
  Check,
  ExternalLink,
  FileText,
  Link as LinkIcon,
  LoaderCircle,
  MapPin,
  Trash2,
  Upload,
  User,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { useApp } from "../context/AppContext";
import { supabase } from "../lib/supabase";

interface ProfileState {
  name: string;
  email: string;
  career: string;
  university: string;
  bio: string;
  location: string;
  portfolioUrl: string;
  linkedinUrl: string;
  skills: string;
}

interface ProfileRow {
  full_name: string;
  email: string;
  career: string | null;
  university: string | null;
  bio: string | null;
  location: string | null;
  portfolio_url: string | null;
  linkedin_url: string | null;
  skills: string[] | null;
  cv_path: string | null;
}

interface ProfileFieldProps {
  label: string;
  value: string;
  editing: boolean;
  placeholder?: string;
  type?: string;
  readOnly?: boolean;
  onChange: (value: string) => void;
}

interface SectionCardProps {
  title: string;
  icon: LucideIcon;
  iconColor: string;
  children: ReactNode;
}

function createEmptyProfile(): ProfileState {
  return {
    name: "",
    email: "",
    career: "",
    university: "",
    bio: "",
    location: "",
    portfolioUrl: "",
    linkedinUrl: "",
    skills: "",
  };
}

function mapProfile(row: ProfileRow): ProfileState {
  return {
    name: row.full_name || "",
    email: row.email || "",
    career: row.career || "",
    university: row.university || "",
    bio: row.bio || "",
    location: row.location || "",
    portfolioUrl: row.portfolio_url || "",
    linkedinUrl: row.linkedin_url || "",
    skills: (row.skills || []).join(", "),
  };
}

function getSkills(skills: string) {
  return skills
    .split(",")
    .map((skill) => skill.trim())
    .filter(Boolean);
}

function getFileName(path: string) {
  const name = path.split("/").pop() || "curriculum.pdf";

  return name.replace(/^\d+-/, "");
}

function sanitizeFileName(name: string) {
  return name.replace(/[^\w.\-]/g, "_");
}

function calculateCompletion(profile: ProfileState, hasCv: boolean) {
  let score = 0;

  if (profile.name.trim()) score += 10;
  if (profile.email.trim()) score += 10;
  if (profile.career.trim()) score += 15;
  if (profile.university.trim()) score += 15;
  if (profile.bio.trim()) score += 10;
  if (profile.location.trim()) score += 10;
  if (profile.skills.trim()) score += 10;
  if (hasCv) score += 20;

  return score;
}

function isValidUrl(value: string) {
  if (!value.trim()) return true;

  try {
    const url = new URL(value);

    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function SectionCard({
  title,
  icon: Icon,
  iconColor,
  children,
}: SectionCardProps) {
  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
      <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-[#0F172A]">
        <Icon className="h-5 w-5" style={{ color: iconColor }} />
        {title}
      </h3>

      {children}
    </section>
  );
}

function ProfileField({
  label,
  value,
  editing,
  placeholder = "No especificado",
  type = "text",
  readOnly = false,
  onChange,
}: ProfileFieldProps) {
  return (
    <div>
      <label className="mb-1 block text-sm text-slate-500">{label}</label>

      {editing && !readOnly ? (
        <input
          type={type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none transition-all focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/20"
        />
      ) : (
        <p className="font-medium text-slate-900">
          {value.trim() || "No especificado"}
        </p>
      )}
    </div>
  );
}

function TextAreaField({
  label,
  value,
  editing,
  placeholder,
  onChange,
}: {
  label: string;
  value: string;
  editing: boolean;
  placeholder: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label className="mb-1 block text-sm text-slate-500">{label}</label>

      {editing ? (
        <textarea
          rows={4}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none transition-all focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/20"
        />
      ) : (
        <p className="text-sm leading-7 text-slate-600">
          {value.trim() || "No especificado"}
        </p>
      )}
    </div>
  );
}

function CompletionAlert({
  completion,
  onEdit,
}: {
  completion: number;
  onEdit: () => void;
}) {
  if (completion >= 100) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-100 p-4"
    >
      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />

      <div className="flex-1">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h4 className="font-bold text-amber-900">
              Completa tu perfil ({completion}%)
            </h4>

            <p className="mt-1 text-sm text-amber-700">
              Completa tu información y sube tu CV para mejorar tus
              postulaciones.
            </p>
          </div>

          <button
            type="button"
            onClick={onEdit}
            className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-amber-700"
          >
            Completar
          </button>
        </div>

        <div className="mt-3 h-2 overflow-hidden rounded-full bg-amber-200">
          <div
            className="h-full rounded-full bg-amber-600 transition-all duration-500"
            style={{ width: `${completion}%` }}
          />
        </div>
      </div>
    </motion.div>
  );
}

function SkillsField({
  skills,
  editing,
  onChange,
}: {
  skills: string;
  editing: boolean;
  onChange: (value: string) => void;
}) {
  const skillList = getSkills(skills);

  return (
    <div>
      <label className="mb-1 block text-sm text-slate-500">
        Habilidades separadas por coma
      </label>

      {editing ? (
        <input
          type="text"
          value={skills}
          onChange={(event) => onChange(event.target.value)}
          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none transition-all focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/20"
          placeholder="React, SQL, Diseño UX..."
        />
      ) : skillList.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {skillList.map((skill) => (
            <span
              key={skill}
              className="rounded-lg bg-slate-100 px-3 py-1 text-sm text-slate-600"
            >
              {skill}
            </span>
          ))}
        </div>
      ) : (
        <p className="text-sm text-slate-400">No especificado</p>
      )}
    </div>
  );
}

function CVCard({
  cvPath,
  pendingFile,
  editing,
  saving,
  error,
  onUpload,
  onRemove,
  onOpen,
}: {
  cvPath: string | null;
  pendingFile: File | null;
  editing: boolean;
  saving: boolean;
  error: string;
  onUpload: (event: ChangeEvent<HTMLInputElement>) => void;
  onRemove: () => void;
  onOpen: () => void;
}) {
  const hasCv = Boolean(cvPath || pendingFile);
  const fileName = pendingFile?.name || (cvPath ? getFileName(cvPath) : "");
  const isPending = Boolean(pendingFile);

  return (
    <SectionCard title="Mi CV" icon={FileText} iconColor="#F59E0B">
      {hasCv ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex min-w-0 items-center gap-3">
              <FileText className="h-8 w-8 shrink-0 text-[#2563EB]" />

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900">
                  {fileName}
                </p>

                <p className="text-xs text-slate-500">
                  {isPending
                    ? "Pendiente de guardar"
                    : "CV guardado en TALENTON"}
                </p>
              </div>
            </div>

            {editing && (
              <button
                type="button"
                disabled={saving}
                onClick={onRemove}
                className="rounded-lg p-2 text-red-500 transition-colors hover:bg-red-50 disabled:opacity-50"
                aria-label="Eliminar CV"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>

          {!isPending && cvPath && (
            <button
              type="button"
              onClick={onOpen}
              disabled={saving}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-50 px-4 py-2 text-sm font-semibold text-[#2563EB] transition-colors hover:bg-blue-100 disabled:opacity-50"
            >
              <ExternalLink className="h-4 w-4" />
              Ver mi CV
            </button>
          )}
        </div>
      ) : (
        <div className="rounded-xl border-2 border-dashed border-slate-200 p-6 text-center">
          <Upload className="mx-auto mb-2 h-8 w-8 text-slate-400" />

          <p className="mb-4 text-sm text-slate-600">
            Sube tu currículum en PDF. Máximo 5 MB.
          </p>

          {editing ? (
            <label className="inline-block cursor-pointer rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-200">
              Seleccionar archivo
              <input
                type="file"
                className="hidden"
                accept=".pdf,application/pdf"
                onChange={onUpload}
              />
            </label>
          ) : (
            <button
              type="button"
              disabled
              className="cursor-not-allowed rounded-lg bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-400"
            >
              Activa edición para subir CV
            </button>
          )}
        </div>
      )}

      {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
    </SectionCard>
  );
}

function LinksCard({
  profile,
  editing,
  onFieldChange,
}: {
  profile: ProfileState;
  editing: boolean;
  onFieldChange: (field: keyof ProfileState, value: string) => void;
}) {
  return (
    <SectionCard title="Enlaces" icon={LinkIcon} iconColor="#8B5CF6">
      <div className="space-y-4">
        <ProfileField
          label="Portafolio / GitHub"
          value={profile.portfolioUrl}
          editing={editing}
          type="url"
          placeholder="https://github.com/usuario"
          onChange={(value) => onFieldChange("portfolioUrl", value)}
        />

        <ProfileField
          label="LinkedIn"
          value={profile.linkedinUrl}
          editing={editing}
          type="url"
          placeholder="https://linkedin.com/in/usuario"
          onChange={(value) => onFieldChange("linkedinUrl", value)}
        />

        {!editing && (
          <div className="space-y-2">
            {profile.portfolioUrl && (
              <a
                href={profile.portfolioUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 truncate text-sm font-medium text-[#2563EB] hover:underline"
              >
                <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                Abrir portafolio
              </a>
            )}

            {profile.linkedinUrl && (
              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 truncate text-sm font-medium text-[#2563EB] hover:underline"
              >
                <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                Abrir LinkedIn
              </a>
            )}
          </div>
        )}
      </div>
    </SectionCard>
  );
}

export function TalentProfile() {
  const { user } = useApp();

  const [profile, setProfile] = useState<ProfileState>(createEmptyProfile);
  const [savedProfile, setSavedProfile] =
    useState<ProfileState>(createEmptyProfile);

  const [cvPath, setCvPath] = useState<string | null>(null);
  const [savedCvPath, setSavedCvPath] = useState<string | null>(null);
  const [pendingFile, setPendingFile] = useState<File | null>(null);

  const [editing, setEditing] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState("");

  const hasCv = Boolean(cvPath || pendingFile);

  const completion = useMemo(
    () => calculateCompletion(profile, hasCv),
    [profile, hasCv]
  );

  useEffect(() => {
    let active = true;

    const loadProfile = async () => {
      if (!user) {
        if (active) {
          setLoadingProfile(false);
        }
        return;
      }

      setLoadingProfile(true);
      setError("");

      const { data, error: loadError } = await supabase
        .from("profiles")
        .select(
          "full_name, email, career, university, bio, location, portfolio_url, linkedin_url, skills, cv_path"
        )
        .eq("id", user.id)
        .maybeSingle();

      if (!active) return;

      if (loadError || !data) {
        setError("No se pudo cargar tu perfil.");
        setLoadingProfile(false);
        return;
      }

      const realProfile = mapProfile(data as ProfileRow);

      setProfile(realProfile);
      setSavedProfile(realProfile);
      setCvPath(data.cv_path || null);
      setSavedCvPath(data.cv_path || null);
      setPendingFile(null);
      setLoadingProfile(false);
    };

    void loadProfile();

    return () => {
      active = false;
    };
  }, [user]);

  const updateField = (field: keyof ProfileState, value: string) => {
    setProfile((current) => ({
      ...current,
      [field]: value,
    }));

    setSaveSuccess(false);
    setError("");
  };

  const startEditing = () => {
    setEditing(true);
    setSaveSuccess(false);
    setError("");
  };

  const cancelEditing = () => {
    setProfile(savedProfile);
    setCvPath(savedCvPath);
    setPendingFile(null);
    setEditing(false);
    setError("");
  };

  const validateProfile = () => {
    if (!profile.name.trim()) {
      setError("Ingresa tu nombre completo.");
      return false;
    }

    if (!profile.career.trim()) {
      setError("Ingresa tu carrera o especialidad.");
      return false;
    }

    if (!profile.university.trim()) {
      setError("Ingresa tu universidad o instituto.");
      return false;
    }

    if (!isValidUrl(profile.portfolioUrl)) {
      setError("El enlace de portafolio debe iniciar con http:// o https://.");
      return false;
    }

    if (!isValidUrl(profile.linkedinUrl)) {
      setError("El enlace de LinkedIn debe iniciar con http:// o https://.");
      return false;
    }

    return true;
  };

  const saveProfile = async () => {
    if (!user || saving || !validateProfile()) return;

    setSaving(true);
    setError("");

    let nextCvPath = cvPath;

    try {
      if (pendingFile) {
        const storagePath = `${user.id}/${Date.now()}-${sanitizeFileName(
          pendingFile.name
        )}`;

        const { error: uploadError } = await supabase.storage
          .from("cvs")
          .upload(storagePath, pendingFile, {
            contentType: "application/pdf",
            upsert: false,
          });

        if (uploadError) {
          throw new Error("No se pudo subir el CV. Inténtalo nuevamente.");
        }

        nextCvPath = storagePath;
      }

      const { error: updateError } = await supabase
        .from("profiles")
        .update({
          full_name: profile.name.trim(),
          career: profile.career.trim(),
          university: profile.university.trim(),
          bio: profile.bio.trim() || null,
          location: profile.location.trim() || null,
          portfolio_url: profile.portfolioUrl.trim() || null,
          linkedin_url: profile.linkedinUrl.trim() || null,
          skills: getSkills(profile.skills),
          cv_path: nextCvPath,
        })
        .eq("id", user.id);

      if (updateError) {
        throw new Error("No se pudieron guardar los cambios del perfil.");
      }

      if (savedCvPath && savedCvPath !== nextCvPath) {
        const { error: deleteError } = await supabase.storage
          .from("cvs")
          .remove([savedCvPath]);

        if (deleteError) {
          console.error(deleteError);
        }
      }

      await supabase.auth.updateUser({
        data: {
          name: profile.name.trim(),
        },
      });

      const cleanedProfile: ProfileState = {
        ...profile,
        name: profile.name.trim(),
        career: profile.career.trim(),
        university: profile.university.trim(),
        bio: profile.bio.trim(),
        location: profile.location.trim(),
        portfolioUrl: profile.portfolioUrl.trim(),
        linkedinUrl: profile.linkedinUrl.trim(),
        skills: getSkills(profile.skills).join(", "),
      };

      setProfile(cleanedProfile);
      setSavedProfile(cleanedProfile);
      setCvPath(nextCvPath);
      setSavedCvPath(nextCvPath);
      setPendingFile(null);
      setEditing(false);
      setSaveSuccess(true);

      toast.success("Perfil actualizado correctamente.");
    } catch (saveError) {
      const message =
        saveError instanceof Error
          ? saveError.message
          : "No se pudo guardar el perfil.";

      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const handleFileUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];

    event.target.value = "";

    if (!selectedFile) return;

    const isPdf =
      selectedFile.type === "application/pdf" ||
      selectedFile.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      setError("Solo se permite subir archivos PDF.");
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError("El archivo no debe superar los 5 MB.");
      return;
    }

    setPendingFile(selectedFile);
    setError("");
    setSaveSuccess(false);
  };

  const removeCv = () => {
    setPendingFile(null);
    setCvPath(null);
    setSaveSuccess(false);
  };

  const openCv = async () => {
    if (!cvPath) return;

    const { data, error: signedUrlError } = await supabase.storage
      .from("cvs")
      .createSignedUrl(cvPath, 60);

    if (signedUrlError || !data?.signedUrl) {
      toast.error("No se pudo abrir el CV.");
      return;
    }

    window.open(data.signedUrl, "_blank", "noopener,noreferrer");
  };

  if (loadingProfile) {
    return (
      <div className="flex min-h-[360px] items-center justify-center">
        <LoaderCircle className="h-7 w-7 animate-spin text-[#2563EB]" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F172A]">
            Mi perfil profesional
          </h1>

          <p className="text-sm text-slate-500">
            Actualiza tu información para postular con un perfil más completo.
          </p>
        </div>

        {editing ? (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={cancelEditing}
              disabled={saving}
              className="rounded-xl px-4 py-2 font-medium text-slate-600 transition-colors hover:bg-slate-100 disabled:opacity-50"
            >
              Cancelar
            </button>

            <button
              type="button"
              onClick={saveProfile}
              disabled={saving}
              className="flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2 font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:opacity-50"
            >
              {saving && <LoaderCircle className="h-4 w-4 animate-spin" />}
              {saving ? "Guardando..." : "Guardar cambios"}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={startEditing}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 font-semibold text-[#0F172A] transition-colors hover:bg-slate-50"
          >
            Editar perfil
          </button>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-red-600">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span className="text-sm font-medium">{error}</span>
        </div>
      )}

      {saveSuccess && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 rounded-xl bg-emerald-100 p-4 text-[#059669]"
        >
          <Check className="h-5 w-5" />
          <span className="font-medium">Perfil actualizado correctamente.</span>
        </motion.div>
      )}

      {!editing && (
        <CompletionAlert completion={completion} onEdit={startEditing} />
      )}

      <div className="grid gap-6 md:grid-cols-3">
        <div className="space-y-6 md:col-span-2">
          <SectionCard
            title="Información general"
            icon={User}
            iconColor="#2563EB"
          >
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <ProfileField
                  label="Nombre completo"
                  value={profile.name}
                  editing={editing}
                  placeholder="Tu nombre completo"
                  onChange={(value) => updateField("name", value)}
                />

                <ProfileField
                  label="Correo electrónico"
                  value={profile.email}
                  editing={editing}
                  readOnly
                  type="email"
                  onChange={() => undefined}
                />
              </div>

              {editing && (
                <p className="-mt-2 text-xs text-slate-400">
                  El correo se administra desde tu cuenta de acceso.
                </p>
              )}

              <TextAreaField
                label="Sobre mí"
                value={profile.bio}
                editing={editing}
                placeholder="Cuéntanos brevemente sobre ti, tus intereses y objetivos."
                onChange={(value) => updateField("bio", value)}
              />

              <div>
                <label className="mb-1 flex items-center gap-1 text-sm text-slate-500">
                  <MapPin className="h-3 w-3" />
                  Ubicación
                </label>

                {editing ? (
                  <input
                    type="text"
                    value={profile.location}
                    onChange={(event) =>
                      updateField("location", event.target.value)
                    }
                    placeholder="Ej: Lima, Perú"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none transition-all focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/20"
                  />
                ) : (
                  <p className="font-medium text-slate-900">
                    {profile.location || "No especificado"}
                  </p>
                )}
              </div>
            </div>
          </SectionCard>

          <SectionCard
            title="Formación y habilidades"
            icon={BookOpen}
            iconColor="#10B981"
          >
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <ProfileField
                  label="Carrera / Especialidad"
                  value={profile.career}
                  editing={editing}
                  placeholder="Ingeniería de Sistemas"
                  onChange={(value) => updateField("career", value)}
                />

                <ProfileField
                  label="Universidad / Instituto"
                  value={profile.university}
                  editing={editing}
                  placeholder="Universidad de Ciencias y Humanidades"
                  onChange={(value) => updateField("university", value)}
                />
              </div>

              <SkillsField
                skills={profile.skills}
                editing={editing}
                onChange={(value) => updateField("skills", value)}
              />
            </div>
          </SectionCard>
        </div>

        <div className="space-y-6">
          <CVCard
            cvPath={cvPath}
            pendingFile={pendingFile}
            editing={editing}
            saving={saving}
            error=""
            onUpload={handleFileUpload}
            onRemove={removeCv}
            onOpen={openCv}
          />

          <LinksCard
            profile={profile}
            editing={editing}
            onFieldChange={updateField}
          />
        </div>
      </div>
    </div>
  );
}

