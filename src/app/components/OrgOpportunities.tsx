import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Briefcase,
  CalendarDays,
  CheckCircle2,
  Clock,
  LoaderCircle,
  Pencil,
  Search,
  Users,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "../lib/supabase";
import { EditOpportunityModal } from "./EditOpportunityModal";

type OpportunityStatus =
  | "draft"
  | "pending"
  | "published"
  | "rejected"
  | "closed"
  | "finished";

type FilterStatus = "all" | OpportunityStatus;

interface OrgOpportunity {
  id: string;
  title: string;
  type: string;
  area: string;
  modality: string;
  deadline: string;
  vacancies: number;
  hours: number;
  description: string;
  skills: string[];
  status: OpportunityStatus;
  createdAt: string;
}

const VALID_STATUSES: OpportunityStatus[] = [
  "draft",
  "pending",
  "published",
  "rejected",
  "closed",
  "finished",
];

const STATUS_INFO: Record<
  OpportunityStatus,
  { label: string; className: string }
> = {
  draft: {
    label: "Borrador",
    className: "bg-slate-100 text-slate-600",
  },
  pending: {
    label: "Pendiente de revisión",
    className: "bg-amber-100 text-amber-700",
  },
  published: {
    label: "Publicada",
    className: "bg-emerald-100 text-emerald-700",
  },
  rejected: {
    label: "Rechazada",
    className: "bg-red-100 text-red-700",
  },
  closed: {
    label: "Convocatoria cerrada",
    className: "bg-slate-200 text-slate-700",
  },
  finished: {
    label: "Proyecto finalizado",
    className: "bg-violet-100 text-violet-700",
  },
};

function normalizeStatus(value: unknown): OpportunityStatus {
  const status = String(value || "pending");

  return VALID_STATUSES.includes(status as OpportunityStatus)
    ? (status as OpportunityStatus)
    : "pending";
}

function formatDate(value: string) {
  if (!value) return "Sin fecha límite";

  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) return "Sin fecha límite";

  return new Intl.DateTimeFormat("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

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

  return "No se pudo actualizar la oportunidad.";
}

export function OrgOpportunities() {
  const [opportunities, setOpportunities] = useState<OrgOpportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterStatus>("all");
  const [updatingId, setUpdatingId] = useState("");
  const [editingOpportunityId, setEditingOpportunityId] = useState("");

  const loadOpportunities = async () => {
    setLoading(true);
    setLoadError("");

    const { data, error } = await supabase
      .from("opportunities")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error cargando oportunidades:", error);
      setLoadError(
        error.message || "No se pudieron cargar las oportunidades."
      );
      setLoading(false);
      return;
    }

    const formatted: OrgOpportunity[] = (data || []).map((item) => {
      const row = item as Record<string, unknown>;

      return {
        id: String(row.id || ""),
        title: String(row.title || "Oportunidad sin título"),
        type: String(
          row.opportunity_type || row.type || "Oportunidad"
        ),
        area: String(row.area || "Área no especificada"),
        modality: String(row.modality || "Modalidad no especificada"),
        deadline: String(row.deadline || ""),
        vacancies: Number(row.vacancies || 0),
        hours: Number(row.hours || 0),
        description: String(row.description || ""),
        skills: Array.isArray(row.skills) ? row.skills.map(String) : [],
        status: normalizeStatus(row.status),
        createdAt: String(row.created_at || ""),
      };
    });

    setOpportunities(formatted);
    setLoading(false);
  };

  useEffect(() => {
    void loadOpportunities();
  }, []);

  const filteredOpportunities = useMemo(() => {
    const term = search.trim().toLowerCase();

    return opportunities.filter((opportunity) => {
      const matchesStatus =
        filter === "all" || opportunity.status === filter;

      const matchesSearch = [
        opportunity.title,
        opportunity.type,
        opportunity.area,
      ]
        .join(" ")
        .toLowerCase()
        .includes(term);

      return matchesStatus && matchesSearch;
    });
  }, [filter, opportunities, search]);

  const counts = useMemo(
    () => ({
      total: opportunities.length,
      published: opportunities.filter(
        (opportunity) => opportunity.status === "published"
      ).length,
      pending: opportunities.filter(
        (opportunity) => opportunity.status === "pending"
      ).length,
      finished: opportunities.filter(
        (opportunity) => opportunity.status === "finished"
      ).length,
    }),
    [opportunities]
  );

  const changeStatus = async (
    opportunity: OrgOpportunity,
    nextStatus: "closed" | "finished"
  ) => {
    const actionText =
      nextStatus === "closed"
        ? "cerrar esta convocatoria"
        : "finalizar este proyecto";

    const confirmed = window.confirm(
      `¿Seguro que deseas ${actionText}? Esta acción actualizará el estado de la oportunidad.`
    );

    if (!confirmed) return;

    setUpdatingId(opportunity.id);

    try {
      const { error } = await supabase
        .from("opportunities")
        .update({ status: nextStatus })
        .eq("id", opportunity.id);

      if (error) {
        throw error;
      }

      setOpportunities((current) =>
        current.map((item) =>
          item.id === opportunity.id
            ? { ...item, status: nextStatus }
            : item
        )
      );

      toast.success(
        nextStatus === "closed"
          ? "Convocatoria cerrada correctamente."
          : "Proyecto marcado como finalizado."
      );
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setUpdatingId("");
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
          No se pudieron cargar las oportunidades
        </h2>

        <p className="mt-2 text-sm text-red-600">{loadError}</p>

        <button
          type="button"
          onClick={() => void loadOpportunities()}
          className="mt-5 rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white hover:bg-red-700"
        >
          Intentar nuevamente
        </button>
      </section>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <section>
        <h2 className="text-2xl font-extrabold text-[#0F172A]">
          Mis oportunidades
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Revisa el estado de tus convocatorias y administra sus etapas.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard
          label="Oportunidades creadas"
          value={counts.total}
          icon={Briefcase}
          color="#2563EB"
          background="#EFF6FF"
        />

        <SummaryCard
          label="Publicadas"
          value={counts.published}
          icon={CheckCircle2}
          color="#10B981"
          background="#D1FAE5"
        />

        <SummaryCard
          label="Pendientes de revisión"
          value={counts.pending}
          icon={Clock}
          color="#F59E0B"
          background="#FEF3C7"
        />

        <SummaryCard
          label="Proyectos finalizados"
          value={counts.finished}
          icon={CheckCircle2}
          color="#8B5CF6"
          background="#EDE9FE"
        />
      </section>

      <section className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar oportunidad"
              className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition-all focus:border-[#10B981] focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <select
            value={filter}
            onChange={(event) =>
              setFilter(event.target.value as FilterStatus)
            }
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-600 outline-none focus:border-[#10B981]"
          >
            <option value="all">Todos los estados</option>
            <option value="pending">Pendientes</option>
            <option value="published">Publicadas</option>
            <option value="closed">Cerradas</option>
            <option value="finished">Finalizadas</option>
            <option value="rejected">Rechazadas</option>
          </select>
        </div>

        {filteredOpportunities.length === 0 ? (
          <div className="py-16 text-center">
            <Briefcase className="mx-auto mb-3 h-10 w-10 text-slate-300" />

            <h3 className="font-bold text-[#0F172A]">
              No hay oportunidades para mostrar
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Publica una oportunidad para empezar a recibir postulaciones.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOpportunities.map((opportunity) => {
              const statusInfo = STATUS_INFO[opportunity.status];
              const isUpdating = updatingId === opportunity.id;
              const canEdit = [
                "draft",
                "pending",
                "rejected",
                "published",
              ].includes(opportunity.status);

              return (
                <article
                  key={opportunity.id}
                  className="rounded-2xl border border-slate-100 p-5 transition-shadow hover:shadow-sm"
                >
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-bold ${statusInfo.className}`}
                        >
                          {statusInfo.label}
                        </span>

                        <span className="text-xs font-medium text-slate-400">
                          {opportunity.type} · {opportunity.modality}
                        </span>
                      </div>

                      <h3 className="text-lg font-bold text-[#0F172A]">
                        {opportunity.title}
                      </h3>

                      {opportunity.description && (
                        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">
                          {opportunity.description}
                        </p>
                      )}

                      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                          <Users className="h-3.5 w-3.5" />
                          {opportunity.vacancies} vacante(s)
                        </span>

                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {opportunity.hours} horas estimadas
                        </span>

                        <span className="flex items-center gap-1">
                          <CalendarDays className="h-3.5 w-3.5" />
                          Cierre: {formatDate(opportunity.deadline)}
                        </span>
                      </div>

                      {opportunity.skills.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {opportunity.skills.slice(0, 6).map((skill) => (
                            <span
                              key={`${opportunity.id}-${skill}`}
                              className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex shrink-0 flex-wrap gap-2 lg:flex-col">
                      {canEdit && (
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() =>
                            setEditingOpportunityId(opportunity.id)
                          }
                          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          <Pencil className="h-4 w-4" />
                          Editar oportunidad
                        </button>
                      )}

                      {opportunity.status === "published" && (
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() =>
                            void changeStatus(opportunity, "closed")
                          }
                          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {isUpdating ? (
                            <LoaderCircle className="h-4 w-4 animate-spin" />
                          ) : (
                            <XCircle className="h-4 w-4" />
                          )}

                          Cerrar convocatoria
                        </button>
                      )}

                      {opportunity.status === "closed" && (
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() =>
                            void changeStatus(opportunity, "finished")
                          }
                          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#10B981] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#059669] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {isUpdating ? (
                            <LoaderCircle className="h-4 w-4 animate-spin" />
                          ) : (
                            <CheckCircle2 className="h-4 w-4" />
                          )}

                          Finalizar proyecto
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {editingOpportunityId && (
        <EditOpportunityModal
          opportunityId={editingOpportunityId}
          onClose={() => setEditingOpportunityId("")}
          onSaved={() => {
            setEditingOpportunityId("");
            void loadOpportunities();
          }}
        />
      )}
    </div>
  );
}

function SummaryCard({
  label,
  value,
  icon: Icon,
  color,
  background,
}: {
  label: string;
  value: number;
  icon: typeof Briefcase;
  color: string;
  background: string;
}) {
  return (
    <article className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
      <div
        className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl"
        style={{ backgroundColor: background }}
      >
        <Icon className="h-5 w-5" style={{ color }} />
      </div>

      <p className="text-2xl font-extrabold text-[#0F172A]">{value}</p>
      <p className="mt-1 text-sm text-slate-500">{label}</p>
    </article>
  );
}

