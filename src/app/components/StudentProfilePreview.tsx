import { useEffect, useState } from "react";
import {
  Award,
  ExternalLink,
  FileText,
  Globe2,
  Linkedin,
  LoaderCircle,
  Mail,
  MapPin,
  UserRound,
  X,
} from "lucide-react";
import { supabase } from "../lib/supabase";

interface StudentPreviewProfile {
  fullName: string;
  email: string;
  career: string;
  university: string;
  bio: string;
  location: string;
  portfolioUrl: string;
  linkedinUrl: string;
  skills: string[];
  cvPath: string | null;
}

function toExternalUrl(value: string) {
  const cleanValue = value.trim();

  if (!cleanValue) return "";

  return /^https?:\/\//i.test(cleanValue)
    ? cleanValue
    : `https://${cleanValue}`;
}

export function StudentProfilePreview({
  studentId,
  showEmail,
  showProfessionalLinks,
  onClose,
}: {
  studentId: string;
  showEmail: boolean;
  showProfessionalLinks: boolean;
  onClose: () => void;
}) {
  const [profile, setProfile] = useState<StudentPreviewProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let active = true;

    const loadProfile = async () => {
      setLoading(true);
      setLoadError("");

      const { data, error } = await supabase
        .from("profiles")
        .select(
          "full_name, email, career, university, bio, location, portfolio_url, linkedin_url, skills, cv_path"
        )
        .eq("id", studentId)
        .maybeSingle();

      if (!active) return;

      if (error || !data) {
        setLoadError("No se pudo cargar la vista previa de tu perfil.");
        setLoading(false);
        return;
      }

      const skills = Array.isArray(data.skills)
        ? data.skills.filter(
            (skill): skill is string => typeof skill === "string"
          )
        : [];

      setProfile({
        fullName: data.full_name ?? "Talento TALENTON",
        email: data.email ?? "",
        career: data.career ?? "",
        university: data.university ?? "",
        bio: data.bio ?? "",
        location: data.location ?? "",
        portfolioUrl: data.portfolio_url ?? "",
        linkedinUrl: data.linkedin_url ?? "",
        skills,
        cvPath: data.cv_path ?? null,
      });

      setLoading(false);
    };

    void loadProfile();

    return () => {
      active = false;
    };
  }, [studentId]);

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <section
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-[#F8FAFC] shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="sticky top-0 z-10 flex items-start justify-between border-b border-slate-100 bg-white p-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-[#2563EB]">
              Vista previa
            </p>

            <h2 className="mt-1 text-xl font-extrabold text-[#0F172A]">
              Así ve tu perfil una organización
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Vista durante la etapa de evaluación.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            aria-label="Cerrar vista previa"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="p-6">
          {loading && (
            <div className="flex min-h-72 items-center justify-center">
              <LoaderCircle className="h-7 w-7 animate-spin text-[#2563EB]" />
            </div>
          )}

          {!loading && loadError && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-center text-sm text-red-600">
              {loadError}
            </div>
          )}

          {!loading && profile && (
            <div className="space-y-5">
              <section className="rounded-3xl bg-white p-6">
                <div className="flex items-start gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-100">
                    <UserRound className="h-7 w-7 text-[#2563EB]" />
                  </div>

                  <div>
                    <h3 className="text-xl font-extrabold text-[#0F172A]">
                      {profile.fullName}
                    </h3>

                    {(profile.career || profile.university) && (
                      <p className="mt-1 text-sm leading-6 text-slate-500">
                        {[profile.career, profile.university]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    )}

                    {profile.location && (
                      <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-500">
                        <MapPin className="h-4 w-4" />
                        {profile.location}
                      </p>
                    )}
                  </div>
                </div>

                {profile.bio && (
                  <p className="mt-5 border-t border-slate-100 pt-5 text-sm leading-7 text-slate-600">
                    {profile.bio}
                  </p>
                )}
              </section>

              {profile.skills.length > 0 && (
                <section className="rounded-3xl bg-white p-6">
                  <h3 className="mb-3 flex items-center gap-2 font-bold text-[#0F172A]">
                    <Award className="h-4 w-4 text-amber-500" />
                    Habilidades
                  </h3>

                  <div className="flex flex-wrap gap-2">
                    {profile.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-[#2563EB]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </section>
              )}

              {showEmail && profile.email && (
                <section className="rounded-3xl bg-white p-6">
                  <h3 className="mb-2 flex items-center gap-2 font-bold text-[#0F172A]">
                    <Mail className="h-4 w-4 text-[#2563EB]" />
                    Correo electrónico
                  </h3>

                  <p className="text-sm text-slate-600">{profile.email}</p>
                </section>
              )}

              {showProfessionalLinks &&
                (profile.portfolioUrl || profile.linkedinUrl) && (
                  <section className="rounded-3xl bg-white p-6">
                    <h3 className="mb-3 font-bold text-[#0F172A]">
                      Enlaces profesionales
                    </h3>

                    <div className="space-y-2">
                      {profile.portfolioUrl && (
                        <a
                          href={toExternalUrl(profile.portfolioUrl)}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center justify-between rounded-xl border border-slate-100 px-4 py-3 text-sm font-semibold text-[#2563EB] transition-colors hover:bg-blue-50"
                        >
                          <span className="flex items-center gap-2">
                            <Globe2 className="h-4 w-4" />
                            Portafolio
                          </span>

                          <ExternalLink className="h-4 w-4" />
                        </a>
                      )}

                      {profile.linkedinUrl && (
                        <a
                          href={toExternalUrl(profile.linkedinUrl)}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center justify-between rounded-xl border border-slate-100 px-4 py-3 text-sm font-semibold text-[#2563EB] transition-colors hover:bg-blue-50"
                        >
                          <span className="flex items-center gap-2">
                            <Linkedin className="h-4 w-4" />
                            LinkedIn
                          </span>

                          <ExternalLink className="h-4 w-4" />
                        </a>
                      )}
                    </div>
                  </section>
                )}

              <section className="rounded-3xl bg-white p-6">
                <h3 className="mb-2 flex items-center gap-2 font-bold text-[#0F172A]">
                  <FileText className="h-4 w-4 text-[#2563EB]" />
                  Currículum
                </h3>

                <p className="text-sm text-slate-600">
                  {profile.cvPath
                    ? "CV adjuntado y disponible para la organización."
                    : "Aún no has adjuntado un CV."}
                </p>
              </section>

              <p className="px-2 text-center text-xs leading-5 text-slate-400">
                Tu mensaje, motivación y disponibilidad aparecen según la
                postulación que la organización esté revisando.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

