import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  CalendarDays,
  CheckCircle,
  ExternalLink,
  Eye,
  FileText,
  GraduationCap,
  Link,
  LoaderCircle,
  Mail,
  MapPin,
  Search,
  UserCheck,
  UserRound,
  UserX,
  X,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import { useApp, type Applicant } from "../context/AppContext";
import { supabase } from "../lib/supabase";
import { ApplicantCvViewer } from "./ApplicantCvViewer";
import { ApplicantAchievementsViewer } from "./ApplicantAchievementsViewer";

type DecisionType = "accept" | "reject";

type ApplicantStatus =
  | "reviewing"
  | "accepted"
  | "rejected"
  | "finished";

interface StatusInfo {
  label: string;
  color: string;
  background: string;
  icon: LucideIcon;
}

interface DecisionModalState {
  type: DecisionType;
  applicant: Applicant;
}

interface ApplicantProfileData {
  studentId: string;
  fullName: string;
  email: string;
  career: string;
  university: string;
  bio: string;
  location: string;
  portfolioUrl: string;
  linkedinUrl: string;
  skills: string[];
  cvPath: string;
  applicationMessage: string;
  motivation: string;
  availability: string;
  appliedAt: string;
}

const STATUS_CONFIG: Record<ApplicantStatus, StatusInfo> = {
  reviewing: {
    label: "En revisión",
    color: "#2563EB",
    background: "#EFF6FF",
    icon: Eye,
  },
  accepted: {
    label: "Aceptado",
    color: "#10B981",
    background: "#D1FAE5",
    icon: CheckCircle,
  },
  rejected: {
    label: "Rechazado",
    color: "#EF4444",
    background: "#FEE2E2",
    icon: XCircle,
  },
  finished: {
    label: "Finalizado",
    color: "#8B5CF6",
    background: "#EDE9FE",
    icon: CheckCircle,
  },
};

const STATUS_FILTERS: Array<{
  label: string;
  value: ApplicantStatus | "all";
}> = [
  { label: "Todos", value: "all" },
  { label: "En revisión", value: "reviewing" },
  { label: "Aceptados", value: "accepted" },
  { label: "Rechazados", value: "rejected" },
  { label: "Finalizados", value: "finished" },
];

function getApplicantStatus(status: unknown): ApplicantStatus {
  const value = String(status);

  if (
    value === "reviewing" ||
    value === "accepted" ||
    value === "rejected" ||
    value === "finished"
  ) {
    return value;
  }

  return "reviewing";
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function getStatusInfo(status: unknown): StatusInfo {
  return STATUS_CONFIG[getApplicantStatus(status)];
}

function getText(value: unknown, fallback = "No especificado") {
  return typeof value === "string" && value.trim()
    ? value
    : fallback;
}

function getExternalUrl(value: string) {
  const cleaned = value.trim();

  if (!cleaned) return "";

  if (/^https?:\/\//i.test(cleaned)) {
    return cleaned;
  }

  return `https://${cleaned}`;
}

function formatAppliedDate(value: string) {
  if (!value) return "Fecha no disponible";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Fecha no disponible";
  }

  return new Intl.DateTimeFormat("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function StatusBadge({ status }: { status: unknown }) {
  const config = getStatusInfo(status);

  return (
    <span
      className="rounded-full px-2 py-0.5 text-xs font-semibold"
      style={{
        backgroundColor: config.background,
        color: config.color,
      }}
    >
      {config.label}
    </span>
  );
}

function ScoreCard({
  label,
  score,
  color,
  background,
}: {
  label: string;
  score: number;
  color: string;
  background: string;
}) {
  return (
    <div
      className="rounded-xl p-3 text-center"
      style={{ backgroundColor: background }}
    >
      <p className="text-xl font-extrabold" style={{ color }}>
        {score}
      </p>

      <p className="text-xs text-slate-500">{label}</p>
    </div>
  );
}

function ApplicantSummary({ applicants }: { applicants: Applicant[] }) {
  const totals = useMemo(() => {
    const result = {
      reviewing: 0,
      accepted: 0,
      rejected: 0,
      finished: 0,
    };

    applicants.forEach((applicant) => {
      const status = getApplicantStatus(applicant.status);
      result[status] += 1;
    });

    return result;
  }, [applicants]);

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
      <article className="rounded-2xl border border-slate-100 bg-white p-4">
        <p className="text-xl font-extrabold text-[#0F172A]">
          {applicants.length}
        </p>
        <p className="text-xs text-slate-500">Postulaciones totales</p>
      </article>

      <article className="rounded-2xl border border-slate-100 bg-white p-4">
        <p className="text-xl font-extrabold text-[#2563EB]">
          {totals.reviewing}
        </p>
        <p className="text-xs text-slate-500">En revisión</p>
      </article>

      <article className="rounded-2xl border border-slate-100 bg-white p-4">
        <p className="text-xl font-extrabold text-[#10B981]">
          {totals.accepted}
        </p>
        <p className="text-xs text-slate-500">Aceptados</p>
      </article>

      <article className="rounded-2xl border border-slate-100 bg-white p-4">
        <p className="text-xl font-extrabold text-[#EF4444]">
          {totals.rejected}
        </p>
        <p className="text-xs text-slate-500">Rechazados</p>
      </article>

      <article className="rounded-2xl border border-slate-100 bg-white p-4">
        <p className="text-xl font-extrabold text-[#8B5CF6]">
          {totals.finished}
        </p>
        <p className="text-xs text-slate-500">Finalizados</p>
      </article>
    </div>
  );
}

function ApplicantCard({
  applicant,
  index,
  onView,
  onDecision,
}: {
  applicant: Applicant;
  index: number;
  onView: (applicant: Applicant) => void;
  onDecision: (type: DecisionType, applicant: Applicant) => void;
}) {
  const applicantStatus = getApplicantStatus(applicant.status);

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.35 }}
      className="rounded-2xl border border-slate-100 bg-white p-5 transition-shadow hover:shadow-md"
    >
      <div className="flex items-start gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563EB] to-[#7C3AED] text-sm font-bold text-white">
          {getInitials(applicant.name)}
        </div>

        <div className="min-w-0 flex-1">
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <h3 className="text-[0.9375rem] font-bold text-[#0F172A]">
              {applicant.name}
            </h3>

            <StatusBadge status={applicant.status} />
          </div>

          <p className="text-sm text-slate-500">
            {applicant.career} · {applicant.university}
          </p>

          <p className="mt-0.5 truncate text-xs text-slate-400">
            Para: {applicant.opportunityTitle}
          </p>

          <div className="mt-2 flex flex-wrap gap-1.5">
            {applicant.skills.slice(0, 3).map((skill) => (
              <span
                key={skill}
                className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>

        <div className="hidden shrink-0 gap-3 md:flex">
          <div className="text-center">
            <p className="text-lg font-extrabold text-[#2563EB]">
              {applicant.talentScore}
            </p>
            <p className="text-[0.6875rem] text-slate-400">Talent</p>
          </div>

          <div className="text-center">
            <p className="text-lg font-extrabold text-[#10B981]">
              {applicant.impactScore}
            </p>
            <p className="text-[0.6875rem] text-slate-400">Impact</p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => onView(applicant)}
            className="rounded-lg bg-slate-100 p-2 transition-colors hover:bg-blue-50"
            title="Ver perfil completo"
            aria-label={`Ver perfil de ${applicant.name}`}
          >
            <Eye className="h-4 w-4 text-slate-500" />
          </button>

          {applicantStatus === "reviewing" && (
            <>
              <button
                type="button"
                onClick={() => onDecision("accept", applicant)}
                className="rounded-lg bg-emerald-100 p-2 transition-colors hover:bg-emerald-200"
                title="Aceptar postulante"
                aria-label={`Aceptar a ${applicant.name}`}
              >
                <UserCheck className="h-4 w-4 text-[#10B981]" />
              </button>

              <button
                type="button"
                onClick={() => onDecision("reject", applicant)}
                className="rounded-lg bg-red-100 p-2 transition-colors hover:bg-red-200"
                title="Rechazar postulante"
                aria-label={`Rechazar a ${applicant.name}`}
              >
                <UserX className="h-4 w-4 text-[#EF4444]" />
              </button>
            </>
          )}
        </div>
      </div>

      {applicant.message && (
        <div className="mt-3 border-t border-slate-100 pt-3">
          <p className="text-xs italic text-slate-400">
            “{applicant.message}”
          </p>
        </div>
      )}
    </motion.article>
  );
}

function DetailItem({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-3">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />

      <div className="min-w-0">
        <p className="text-xs font-semibold text-slate-400">{label}</p>
        <p className="mt-0.5 break-words text-sm text-slate-600">{value}</p>
      </div>
    </div>
  );
}

function ProfileLink({
  label,
  url,
}: {
  label: string;
  url: string;
}) {
  const externalUrl = getExternalUrl(url);

  if (!externalUrl) return null;

  return (
    <a
      href={externalUrl}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold text-slate-600 transition-colors hover:bg-slate-50"
    >
      <ExternalLink className="h-4 w-4" />
      {label}
    </a>
  );
}

function ApplicantProfileModal({
  applicant,
  onClose,
  onDecision,
}: {
  applicant: Applicant;
  onClose: () => void;
  onDecision: (type: DecisionType, applicant: Applicant) => void;
}) {
  const [profile, setProfile] = useState<ApplicantProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let active = true;

    const loadProfile = async () => {
      setLoading(true);
      setLoadError("");

      const { data, error } = await supabase.rpc(
        "get_applicant_profile",
        {
          p_application_id: applicant.applicationId,
        }
      );

      if (!active) return;

      if (error) {
        console.error("Error cargando perfil del postulante:", error);

        setLoadError(
          error.message || "No se pudo cargar el perfil del postulante."
        );

        setLoading(false);
        return;
      }

      const result = Array.isArray(data) ? data[0] : data;

      if (!result) {
        setLoadError("No se encontró información para este postulante.");
        setLoading(false);
        return;
      }

      const row = result as Record<string, unknown>;

      setProfile({
        studentId:
          typeof row.student_id === "string" ? row.student_id : "",
        fullName: getText(row.full_name, applicant.name),
        email: getText(row.email, "Correo no disponible"),
        career: getText(row.career, applicant.career),
        university: getText(row.university, applicant.university),
        bio: getText(
          row.bio,
          "El estudiante todavía no agregó una descripción personal."
        ),
        location: getText(row.location, "Ubicación no especificada"),
        portfolioUrl:
          typeof row.portfolio_url === "string"
            ? row.portfolio_url
            : "",
        linkedinUrl:
          typeof row.linkedin_url === "string"
            ? row.linkedin_url
            : "",
        skills: Array.isArray(row.skills)
          ? row.skills.map(String)
          : applicant.skills,
        cvPath: typeof row.cv_path === "string" ? row.cv_path : "",
        applicationMessage: getText(
          row.application_message,
          applicant.message || "El postulante no agregó un mensaje."
        ),
        motivation: getText(
          row.motivation,
          "El postulante no agregó una motivación adicional."
        ),
        availability: getText(
          row.availability,
          "Disponibilidad no especificada"
        ),
        appliedAt:
          typeof row.applied_at === "string" ? row.applied_at : "",
      });

      setLoading(false);
    };

    void loadProfile();

    return () => {
      active = false;
    };
  }, [applicant]);

  const applicantStatus = getApplicantStatus(applicant.status);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: 12 }}
        onClick={(event) => event.stopPropagation()}
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl"
      >
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-extrabold text-[#0F172A]">
              Perfil del postulante
            </h3>

            <p className="text-sm text-slate-500">
              Información enviada para evaluar la postulación.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-100"
            aria-label="Cerrar perfil"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {loading ? (
          <div className="flex min-h-[320px] items-center justify-center">
            <LoaderCircle className="h-7 w-7 animate-spin text-[#10B981]" />
          </div>
        ) : loadError ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-center">
            <XCircle className="mx-auto mb-2 h-7 w-7 text-red-500" />
            <p className="text-sm text-red-600">{loadError}</p>
          </div>
        ) : profile ? (
          <>
            <div className="mb-5 flex flex-col gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#7C3AED] text-lg font-bold text-white">
                {getInitials(profile.fullName)}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="text-lg font-bold text-[#0F172A]">
                    {profile.fullName}
                  </h4>

                  <StatusBadge status={applicant.status} />
                </div>

                <p className="mt-1 text-sm text-slate-500">
                  {profile.career} · {profile.university}
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Postuló el {formatAppliedDate(profile.appliedAt)}
                </p>
              </div>
            </div>

            <div className="mb-5 grid grid-cols-2 gap-3">
              <ScoreCard
                label="Talent Score"
                score={applicant.talentScore}
                color="#2563EB"
                background="#EFF6FF"
              />

              <ScoreCard
                label="Impact Score"
                score={applicant.impactScore}
                color="#10B981"
                background="#D1FAE5"
              />
            </div>

            <div className="mb-5 grid gap-3 sm:grid-cols-2">
              <DetailItem
                icon={Mail}
                label="Correo"
                value={profile.email}
              />

              <DetailItem
                icon={MapPin}
                label="Ubicación"
                value={profile.location}
              />

              <DetailItem
                icon={CalendarDays}
                label="Disponibilidad"
                value={profile.availability}
              />

              <DetailItem
                icon={GraduationCap}
                label="Oportunidad solicitada"
                value={applicant.opportunityTitle}
              />
            </div>

            <section className="mb-5">
              <p className="mb-2 flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                <UserRound className="h-4 w-4 text-slate-400" />
                Sobre el postulante
              </p>

              <p className="rounded-xl border border-slate-100 bg-[#F8FAFC] p-3 text-sm leading-6 text-slate-600">
                {profile.bio}
              </p>
            </section>

            <section className="mb-5">
              <p className="mb-2 flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                <Link className="h-4 w-4 text-slate-400" />
                Habilidades
              </p>

              <div className="flex flex-wrap gap-1.5">
                {profile.skills.length > 0 ? (
                  profile.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600"
                    >
                      {skill}
                    </span>
                  ))
                ) : (
                  <span className="text-sm text-slate-400">
                    No registró habilidades.
                  </span>
                )}
              </div>
            </section>

            {(profile.portfolioUrl || profile.linkedinUrl) && (
              <section className="mb-5">
                <p className="mb-2 text-sm font-bold text-[#0F172A]">
                  Enlaces profesionales
                </p>

                <div className="flex flex-wrap gap-2">
                  <ProfileLink
                    label="Ver portafolio"
                    url={profile.portfolioUrl}
                  />

                  <ProfileLink
                    label="Ver LinkedIn"
                    url={profile.linkedinUrl}
                  />
                </div>
              </section>
            )}

            <section className="mb-4">
              <p className="mb-2 flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                <FileText className="h-4 w-4 text-slate-400" />
                Mensaje de postulación
              </p>

              <p className="rounded-xl border border-slate-100 bg-[#F8FAFC] p-3 text-sm leading-6 text-slate-600">
                {profile.applicationMessage}
              </p>
            </section>

            <section className="mb-5">
              <p className="mb-2 text-sm font-bold text-[#0F172A]">
                Motivación
              </p>

              <p className="rounded-xl border border-slate-100 bg-[#F8FAFC] p-3 text-sm leading-6 text-slate-600">
                {profile.motivation}
              </p>
            </section>

            {profile.cvPath && (
              <div className="mb-5 rounded-2xl bg-blue-50 p-4">
                <p className="mb-3 text-sm text-[#2563EB]">
                  El postulante adjuntó su CV para esta postulación.
                </p>

                <ApplicantCvViewer cvPath={profile.cvPath} />
              </div>
            )}

            {profile.studentId && (
              <ApplicantAchievementsViewer studentId={profile.studentId} />
            )}

            {applicantStatus === "reviewing" && (
              <div className="flex gap-3 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={() => onDecision("reject", applicant)}
                  className="flex-1 rounded-xl border-2 border-red-300 py-2.5 text-sm font-bold text-red-500 transition-colors hover:bg-red-50"
                >
                  Rechazar
                </button>

                <button
                  type="button"
                  onClick={() => onDecision("accept", applicant)}
                  className="flex-1 rounded-xl bg-[#10B981] py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#059669]"
                >
                  Aceptar
                </button>
              </div>
            )}
          </>
        ) : null}
      </motion.div>
    </motion.div>
  );
}

function DecisionModal({
  decision,
  saving,
  onClose,
  onConfirm,
}: {
  decision: DecisionModalState;
  saving: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const isAccepting = decision.type === "accept";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={saving ? undefined : onClose}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: 12 }}
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl"
      >
        <div className="mb-4 text-center">
          <div
            className={`mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl ${
              isAccepting ? "bg-emerald-100" : "bg-red-100"
            }`}
          >
            {isAccepting ? (
              <CheckCircle className="h-6 w-6 text-[#10B981]" />
            ) : (
              <XCircle className="h-6 w-6 text-[#EF4444]" />
            )}
          </div>

          <h3 className="text-lg font-extrabold text-[#0F172A]">
            {isAccepting
              ? "¿Aceptar este postulante?"
              : "¿Rechazar esta postulación?"}
          </h3>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            {isAccepting
              ? `${decision.applicant.name} pasará a la lista de participantes seleccionados.`
              : `La postulación de ${decision.applicant.name} será marcada como rechazada.`}
          </p>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-500 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancelar
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={saving}
            className={`flex-1 rounded-xl py-3 text-sm font-bold text-white transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
              isAccepting
                ? "bg-[#10B981] hover:bg-[#059669]"
                : "bg-[#EF4444] hover:bg-[#DC2626]"
            }`}
          >
            {saving
              ? "Guardando..."
              : isAccepting
                ? "Aceptar"
                : "Rechazar"}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function OrgApplicants() {
  const { applicants, acceptApplicant, rejectApplicant } = useApp();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ApplicantStatus | "all">(
    "all"
  );

  const [selectedApplicant, setSelectedApplicant] = useState<Applicant | null>(
    null
  );

  const [decision, setDecision] = useState<DecisionModalState | null>(null);
  const [savingDecision, setSavingDecision] = useState(false);

  const filteredApplicants = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return applicants.filter((applicant) => {
      const matchesSearch = [
        applicant.name,
        applicant.career,
        applicant.university,
        applicant.opportunityTitle,
      ]
        .join(" ")
        .toLowerCase()
        .includes(normalizedSearch);

      const matchesStatus =
        statusFilter === "all" ||
        getApplicantStatus(applicant.status) === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [applicants, search, statusFilter]);

  const openDecision = (type: DecisionType, applicant: Applicant) => {
    setSelectedApplicant(null);
    setDecision({ type, applicant });
  };

  const confirmDecision = async () => {
    if (!decision || savingDecision) return;

    setSavingDecision(true);

    try {
      if (decision.type === "accept") {
        await acceptApplicant(decision.applicant.applicationId);
      } else {
        await rejectApplicant(decision.applicant.applicationId);
      }

      setDecision(null);
    } finally {
      setSavingDecision(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-extrabold text-[#0F172A]">
            Gestión de postulantes
          </h1>

          <p className="text-sm text-slate-500">
            {applicants.length} postulaciones recibidas
          </p>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar postulante..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-4 text-sm outline-none transition-all focus:border-[#10B981] focus:ring-2 focus:ring-emerald-500/20 sm:w-64"
          />
        </div>
      </div>

      <ApplicantSummary applicants={applicants} />

      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((filter) => {
          const isActive = statusFilter === filter.value;

          return (
            <button
              type="button"
              key={filter.value}
              onClick={() => setStatusFilter(filter.value)}
              className={`rounded-xl px-3 py-2 text-sm font-semibold transition-all ${
                isActive
                  ? "bg-[#10B981] text-white"
                  : "bg-white text-slate-500 hover:bg-slate-100"
              }`}
            >
              {filter.label}
            </button>
          );
        })}
      </div>

      <div className="space-y-3">
        {filteredApplicants.length > 0 ? (
          filteredApplicants.map((applicant, index) => (
            <ApplicantCard
              key={applicant.id}
              applicant={applicant}
              index={index}
              onView={setSelectedApplicant}
              onDecision={openDecision}
            />
          ))
        ) : (
          <div className="rounded-2xl border border-slate-100 bg-white p-10 text-center">
            <Search className="mx-auto mb-3 h-9 w-9 text-slate-300" />

            <p className="font-semibold text-slate-500">
              No se encontraron postulantes.
            </p>

            <p className="mt-1 text-sm text-slate-400">
              Prueba con otro nombre, carrera o estado.
            </p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {selectedApplicant && (
          <ApplicantProfileModal
            applicant={selectedApplicant}
            onClose={() => setSelectedApplicant(null)}
            onDecision={openDecision}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {decision && (
          <DecisionModal
            decision={decision}
            saving={savingDecision}
            onClose={() => setDecision(null)}
            onConfirm={confirmDecision}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

