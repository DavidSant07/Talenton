import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowRight,
  Award,
  Building2,
  CalendarDays,
  CheckCircle,
  Clock,
  Eye,
  FileText,
  LoaderCircle,
  MapPin,
  Search,
  UserRound,
  X,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { supabase } from "../lib/supabase";

type ApplicationStatus =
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

interface StudentApplication {
  applicationId: string;
  opportunityId: string;
  opportunityTitle: string;
  organizationName: string;
  opportunityStatus: string;
  status: ApplicationStatus;
  message: string;
  motivation: string;
  availability: string;
  talentScore: number;
  impactScore: number;
  hours: number;
  modality: string;
  area: string;
  appliedAt: string;
  certificateCode: string;
  certificateIssuedAt: string;
}

const STATUS_CONFIG: Record<ApplicationStatus, StatusInfo> = {
  reviewing: {
    label: "En revisión",
    color: "#2563EB",
    background: "#EFF6FF",
    icon: Clock,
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
    icon: Award,
  },
};

const STATUS_FILTERS: Array<{
  label: string;
  value: ApplicationStatus | "all";
}> = [
  { label: "Todas", value: "all" },
  { label: "En revisión", value: "reviewing" },
  { label: "Aceptadas", value: "accepted" },
  { label: "Rechazadas", value: "rejected" },
  { label: "Finalizadas", value: "finished" },
];

function getApplicationStatus(status: unknown): ApplicationStatus {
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

function formatDate(value: string) {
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

function getText(value: unknown, fallback = "No especificado") {
  return typeof value === "string" && value.trim()
    ? value
    : fallback;
}

function StatusBadge({ status }: { status: ApplicationStatus }) {
  const config = STATUS_CONFIG[status];

  return (
    <span
      className="rounded-full px-2.5 py-1 text-xs font-semibold"
      style={{
        backgroundColor: config.background,
        color: config.color,
      }}
    >
      {config.label}
    </span>
  );
}

function SummaryCards({
  applications,
}: {
  applications: StudentApplication[];
}) {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {(Object.entries(STATUS_CONFIG) as [
        ApplicationStatus,
        StatusInfo
      ][]).map(([status, config]) => {
        const Icon = config.icon;

        const count = applications.filter(
          (application) => application.status === status
        ).length;

        return (
          <article
            key={status}
            className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-3"
          >
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl"
              style={{ backgroundColor: config.background }}
            >
              <Icon className="h-4 w-4" style={{ color: config.color }} />
            </div>

            <div>
              <p className="text-lg font-extrabold text-[#0F172A]">
                {count}
              </p>

              <p className="text-xs text-slate-500">{config.label}</p>
            </div>
          </article>
        );
      })}
    </div>
  );
}

function EmptyApplications({
  onExplore,
}: {
  onExplore: () => void;
}) {
  return (
    <div className="rounded-3xl border border-slate-100 bg-white p-12 text-center">
      <FileText className="mx-auto mb-4 h-12 w-12 text-slate-300" />

      <h3 className="mb-2 text-lg font-bold text-slate-500">
        Aún no has postulado a ninguna oportunidad
      </h3>

      <p className="text-sm text-slate-400">
        Explora oportunidades disponibles y empieza a construir experiencia.
      </p>

      <button
        type="button"
        onClick={onExplore}
        className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-6 py-2.5 font-bold text-white transition-colors hover:bg-[#1D4ED8]"
      >
        Explorar oportunidades
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
}

function ApplicationDetailsModal({
  application,
  onClose,
}: {
  application: StudentApplication;
  onClose: () => void;
}) {
  const config = STATUS_CONFIG[application.status];
  const Icon = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
    >
      <motion.section
        initial={{ opacity: 0, scale: 0.94, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 16 }}
        onClick={(event) => event.stopPropagation()}
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-[#0F172A]">
              Detalle de postulación
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Información registrada en TALENTON.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            aria-label="Cerrar detalle"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mb-5 rounded-2xl bg-[#F8FAFC] p-5">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-bold text-[#0F172A]">
              {application.opportunityTitle}
            </h3>

            <StatusBadge status={application.status} />
          </div>

          <p className="flex items-center gap-2 text-sm text-slate-500">
            <Building2 className="h-4 w-4" />
            {application.organizationName}
          </p>
        </div>

        <div className="mb-5 grid gap-3 sm:grid-cols-2">
          <DetailItem
            icon={CalendarDays}
            label="Fecha de postulación"
            value={formatDate(application.appliedAt)}
          />

          <DetailItem
            icon={Clock}
            label="Horas estimadas"
            value={`${application.hours} horas`}
          />

          <DetailItem
            icon={MapPin}
            label="Área"
            value={application.area}
          />

          <DetailItem
            icon={UserRound}
            label="Disponibilidad indicada"
            value={application.availability}
          />
        </div>

        <div className="mb-5 grid grid-cols-2 gap-3">
          <ScoreItem
            label="Talent Score"
            value={application.talentScore}
            color="#2563EB"
            background="#EFF6FF"
          />

          <ScoreItem
            label="Impact Score"
            value={application.impactScore}
            color="#10B981"
            background="#D1FAE5"
          />
        </div>

        <section className="mb-5">
          <p className="mb-2 text-sm font-bold text-[#0F172A]">
            Mensaje enviado
          </p>

          <p className="rounded-xl border border-slate-100 bg-[#F8FAFC] p-4 text-sm leading-6 text-slate-600">
            {application.message}
          </p>
        </section>

        <section className="mb-5">
          <p className="mb-2 text-sm font-bold text-[#0F172A]">
            Motivación
          </p>

          <p className="rounded-xl border border-slate-100 bg-[#F8FAFC] p-4 text-sm leading-6 text-slate-600">
            {application.motivation}
          </p>
        </section>

        {application.status === "finished" && (
          <div className="rounded-2xl border border-violet-200 bg-violet-50 p-4">
            <div className="flex gap-3">
              <Award className="mt-0.5 h-5 w-5 shrink-0 text-[#8B5CF6]" />

              <div>
                <p className="font-bold text-violet-900">
                  Participación finalizada
                </p>

                <p className="mt-1 text-sm leading-6 text-violet-700">
                  Se registraron {application.hours} horas en esta experiencia.
                </p>

                {application.certificateCode && (
                  <p className="mt-2 break-all font-mono text-xs text-[#7C3AED]">
                    Código: {application.certificateCode}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {application.status === "accepted" && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
            <div className="flex gap-3">
              <Icon className="mt-0.5 h-5 w-5 shrink-0 text-[#10B981]" />

              <div>
                <p className="font-bold text-emerald-800">
                  Fuiste aceptado en esta oportunidad
                </p>

                <p className="mt-1 text-sm leading-6 text-emerald-700">
                  La organización actualizará la participación cuando el
                  proyecto concluya.
                </p>
              </div>
            </div>
          </div>
        )}
      </motion.section>
    </motion.div>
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

      <div>
        <p className="text-xs font-semibold text-slate-400">{label}</p>
        <p className="mt-0.5 text-sm text-slate-600">{value}</p>
      </div>
    </div>
  );
}

function ScoreItem({
  label,
  value,
  color,
  background,
}: {
  label: string;
  value: number;
  color: string;
  background: string;
}) {
  return (
    <div
      className="rounded-xl p-4 text-center"
      style={{ backgroundColor: background }}
    >
      <p className="text-2xl font-extrabold" style={{ color }}>
        {value}
      </p>

      <p className="text-xs text-slate-500">{label}</p>
    </div>
  );
}

function ApplicationCard({
  application,
  index,
  onOpen,
}: {
  application: StudentApplication;
  index: number;
  onOpen: () => void;
}) {
  const config = STATUS_CONFIG[application.status];
  const Icon = config.icon;

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.35 }}
      className="rounded-2xl border border-slate-100 bg-white p-5 transition-shadow hover:shadow-md"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <h3 className="text-base font-bold text-[#0F172A]">
              {application.opportunityTitle}
            </h3>

            <StatusBadge status={application.status} />
          </div>

          <p className="text-sm text-slate-500">
            {application.organizationName}
          </p>

          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <CalendarDays className="h-3.5 w-3.5" />
              {formatDate(application.appliedAt)}
            </span>

            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {application.hours} h estimadas
            </span>

            <span className="flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" />
              {application.modality}
            </span>
          </div>

          {application.message && (
            <p className="mt-3 truncate text-sm italic text-slate-400">
              “{application.message}”
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <div className="hidden text-center sm:block">
            <p className="text-lg font-extrabold text-[#2563EB]">
              {application.talentScore}
            </p>
            <p className="text-[0.6875rem] text-slate-400">Talent</p>
          </div>

          <div className="hidden text-center sm:block">
            <p className="text-lg font-extrabold text-[#10B981]">
              {application.impactScore}
            </p>
            <p className="text-[0.6875rem] text-slate-400">Impact</p>
          </div>

          <button
            type="button"
            onClick={onOpen}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 transition-colors hover:bg-slate-50"
          >
            <Eye className="h-3.5 w-3.5" />
            Ver detalle
          </button>

          <div
            className="flex h-9 w-9 items-center justify-center rounded-xl"
            style={{ backgroundColor: config.background }}
          >
            <Icon className="h-4 w-4" style={{ color: config.color }} />
          </div>
        </div>
      </div>
    </motion.article>
  );
}

export function StudentApplications() {
  const { navigate } = useApp();

  const [applications, setApplications] = useState<StudentApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    ApplicationStatus | "all"
  >("all");

  const [selectedApplication, setSelectedApplication] =
    useState<StudentApplication | null>(null);

  useEffect(() => {
    let active = true;

    const loadApplications = async () => {
      setLoading(true);
      setLoadError("");

      const { data, error } = await supabase.rpc(
        "get_my_application_details"
      );

      if (!active) return;

      if (error) {
        console.error("Error cargando mis postulaciones:", error);
        setLoadError(
          error.message || "No se pudieron cargar tus postulaciones."
        );
        setLoading(false);
        return;
      }

      const formattedApplications: StudentApplication[] = (
          (data || []) as unknown[]
        ).map((item: unknown) => {
          const row = item as Record<string, unknown>;

          return {
            applicationId: String(row.application_id || ""),
            opportunityId: String(row.opportunity_id || ""),
            opportunityTitle: getText(
              row.opportunity_title,
              "Oportunidad TALENTON"
            ),
            organizationName: getText(
              row.organization_name,
              "Organización TALENTON"
            ),
            opportunityStatus: String(row.opportunity_status || ""),
            status: getApplicationStatus(row.application_status),
            message: getText(
              row.application_message,
              "No registraste un mensaje adicional."
            ),
            motivation: getText(
              row.motivation,
              "No registraste una motivación adicional."
            ),
            availability: getText(
              row.availability,
              "Disponibilidad no especificada"
            ),
            talentScore: Number(row.talent_score || 0),
            impactScore: Number(row.impact_score || 0),
            hours: Number(row.hours || 0),
            modality: getText(
              row.modality,
              "Modalidad no especificada"
            ),
            area: getText(row.area, "Área no especificada"),
            appliedAt: String(row.applied_at || ""),
            certificateCode: String(row.certificate_code || ""),
            certificateIssuedAt: String(
              row.certificate_issued_at || ""
            ),
          };
        }
      );

      setApplications(formattedApplications);
      setLoading(false);
    };

    void loadApplications();

    return () => {
      active = false;
    };
  }, []);

  const filteredApplications = useMemo(() => {
    const term = search.trim().toLowerCase();

    return applications.filter((application) => {
      const matchesStatus =
        statusFilter === "all" ||
        application.status === statusFilter;

      const matchesSearch = [
        application.opportunityTitle,
        application.organizationName,
        application.area,
        application.modality,
      ]
        .join(" ")
        .toLowerCase()
        .includes(term);

      return matchesStatus && matchesSearch;
    });
  }, [applications, search, statusFilter]);

  const goToOpportunities = () => {
    navigate("oportunidades");
  };

  if (loading) {
    return (
      <div className="flex min-h-[420px] items-center justify-center">
        <LoaderCircle className="h-7 w-7 animate-spin text-[#2563EB]" />
      </div>
    );
  }

  if (loadError) {
    return (
      <section className="rounded-3xl border border-red-200 bg-red-50 p-7 text-center">
        <XCircle className="mx-auto mb-3 h-9 w-9 text-red-500" />

        <h2 className="text-lg font-extrabold text-red-700">
          No se pudieron cargar tus postulaciones
        </h2>

        <p className="mt-2 text-sm text-red-600">{loadError}</p>
      </section>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-extrabold text-[#0F172A]">
            Mis postulaciones
          </h1>

          <p className="text-sm text-slate-500">
            Seguimiento de todas tus postulaciones.
          </p>
        </div>

        <button
          type="button"
          onClick={goToOpportunities}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-[#1D4ED8]"
        >
          <Search className="h-4 w-4" />
          Explorar oportunidades
        </button>
      </div>

      <SummaryCards applications={applications} />

      {applications.length === 0 ? (
        <EmptyApplications onExplore={goToOpportunities} />
      ) : (
        <>
          <div className="flex flex-col gap-3 rounded-2xl border border-slate-100 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar oportunidad u organización"
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-4 text-sm outline-none transition-all focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {STATUS_FILTERS.map((filter) => {
                const isActive = statusFilter === filter.value;

                return (
                  <button
                    type="button"
                    key={filter.value}
                    onClick={() => setStatusFilter(filter.value)}
                    className={`rounded-xl px-3 py-2 text-xs font-bold transition-all ${
                      isActive
                        ? "bg-[#2563EB] text-white"
                        : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                    }`}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredApplications.length === 0 ? (
            <div className="rounded-3xl border border-slate-100 bg-white p-10 text-center">
              <Search className="mx-auto mb-3 h-9 w-9 text-slate-300" />

              <p className="font-semibold text-slate-500">
                No se encontraron postulaciones.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredApplications.map((application, index) => (
                <ApplicationCard
                  key={application.applicationId}
                  application={application}
                  index={index}
                  onOpen={() => setSelectedApplication(application)}
                />
              ))}
            </div>
          )}
        </>
      )}

      {selectedApplication && (
        <ApplicationDetailsModal
          application={selectedApplication}
          onClose={() => setSelectedApplication(null)}
        />
      )}
    </div>
  );
}
