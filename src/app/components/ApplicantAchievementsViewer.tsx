import { useEffect, useState } from "react";
import {
  type LucideIcon,
  Award,
  CalendarDays,
  ExternalLink,
  FileText,
  GraduationCap,
  LoaderCircle,
  ShieldCheck,
  Trophy,
} from "lucide-react";
import { supabase } from "../lib/supabase";

interface Achievement {
  id: string;
  title: string;
  issuer: string;
  type: string;
  issuedOn: string | null;
  description: string;
  filePath: string;
}

interface AchievementRow {
  id: string;
  title: string;
  issuer: string;
  achievement_type: string;
  issued_on: string | null;
  description: string;
  file_path: string;
}

function formatDate(value: string | null) {
  if (!value) return "Fecha no indicada";

  return new Intl.DateTimeFormat("es-PE", {
    month: "long",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

function getAchievementIcon(type: string): LucideIcon {
  if (type === "Curso") return GraduationCap;
  if (type === "Premio") return Trophy;
  if (type === "Reconocimiento") return ShieldCheck;
  if (type === "Proyecto personal") return Award;

  return FileText;
}

export function ApplicantAchievementsViewer({
  studentId,
}: {
  studentId: string;
}) {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [openingId, setOpeningId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const loadAchievements = async () => {
      setLoading(true);
      setLoadError("");

      const { data, error } = await supabase
        .from("student_achievements")
        .select(
          "id, title, issuer, achievement_type, issued_on, description, file_path"
        )
        .eq("student_id", studentId)
        .order("created_at", { ascending: false });

      if (!active) return;

      if (error) {
        console.error("Error cargando logros:", error);
        setLoadError("No se pudieron cargar los logros del postulante.");
        setLoading(false);
        return;
      }

      const rows = (data || []) as AchievementRow[];

      setAchievements(
        rows.map((achievement) => ({
          id: achievement.id,
          title: achievement.title,
          issuer: achievement.issuer,
          type: achievement.achievement_type,
          issuedOn: achievement.issued_on,
          description: achievement.description,
          filePath: achievement.file_path,
        }))
      );

      setLoading(false);
    };

    void loadAchievements();

    return () => {
      active = false;
    };
  }, [studentId]);

  const openEvidence = async (achievement: Achievement) => {
    setOpeningId(achievement.id);

    const previewWindow = window.open("", "_blank");

    try {
      const { data, error } = await supabase.storage
        .from("achievements")
        .createSignedUrl(achievement.filePath, 600);

      if (error || !data?.signedUrl) {
        throw error || new Error("No se pudo abrir el comprobante.");
      }

      if (previewWindow) {
        previewWindow.location.href = data.signedUrl;
      } else {
        window.location.href = data.signedUrl;
      }
    } catch (error) {
      previewWindow?.close();

      console.error("Error abriendo comprobante:", error);
    } finally {
      setOpeningId(null);
    }
  };

  if (loading) {
    return (
      <section className="mb-5 rounded-2xl border border-slate-100 bg-white p-5">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <LoaderCircle className="h-4 w-4 animate-spin text-[#10B981]" />
          Cargando logros del postulante...
        </div>
      </section>
    );
  }

  if (loadError) {
    return (
      <section className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 p-4">
        <p className="text-sm text-amber-800">{loadError}</p>
      </section>
    );
  }

  return (
    <section className="mb-5 rounded-2xl border border-slate-100 bg-white p-5">
      <div className="mb-4 flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100">
          <Award className="h-5 w-5 text-amber-600" />
        </div>

        <div>
          <h4 className="font-bold text-[#0F172A]">
            Logros y certificados externos
          </h4>

          <p className="mt-1 text-sm leading-6 text-slate-500">
            Cursos, certificados, premios o reconocimientos agregados por el
            postulante.
          </p>
        </div>
      </div>

      {achievements.length === 0 ? (
        <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
          Este postulante aún no registró logros externos.
        </p>
      ) : (
        <div className="space-y-3">
          {achievements.map((achievement) => {
            const Icon = getAchievementIcon(achievement.type);
            const opening = openingId === achievement.id;

            return (
              <article
                key={achievement.id}
                className="rounded-2xl border border-slate-100 bg-slate-50 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white">
                      <Icon className="h-5 w-5 text-[#10B981]" />
                    </div>

                    <div className="min-w-0">
                      <span className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-slate-600">
                        {achievement.type}
                      </span>

                      <h5 className="mt-2 truncate text-sm font-extrabold text-[#0F172A]">
                        {achievement.title}
                      </h5>

                      <p className="mt-1 text-sm text-slate-500">
                        {achievement.issuer}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => void openEvidence(achievement)}
                    disabled={opening}
                    className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs font-bold text-[#059669] transition-colors hover:bg-emerald-50 disabled:opacity-60"
                  >
                    {opening ? (
                      <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <ExternalLink className="h-3.5 w-3.5" />
                    )}

                    Ver
                  </button>
                </div>

                {achievement.issuedOn && (
                  <p className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                    <CalendarDays className="h-3.5 w-3.5" />
                    Emitido en {formatDate(achievement.issuedOn)}
                  </p>
                )}

                {achievement.description && (
                  <p className="mt-3 text-sm leading-6 text-slate-600">
                    {achievement.description}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
