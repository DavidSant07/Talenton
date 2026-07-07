import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Ban,
  CheckCircle2,
  Clock3,
  LoaderCircle,
  RotateCcw,
  Search,
  ShieldAlert,
  Trash2,
  TriangleAlert,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { useApp } from "../context/AppContext";
import { supabase } from "../lib/supabase";

type ModerationStatus = "pending" | "reviewing" | "resolved" | "dismissed";
type TargetType = "user" | "organization" | "opportunity";
type OpportunityModerationAction = "block" | "remove" | "restore";

interface ModerationReport {
  id: string;
  reporter_id: string;
  target_type: TargetType;
  target_id: string;
  reason: string;
  details: string;
  status: ModerationStatus;
  resolution_note: string | null;
  created_at: string;
}

interface TargetLabel {
  title: string;
  subtitle: string;
}

interface OpportunityModerationInfo {
  id: string;
  title: string;
  status: string;
  moderation_reason: string | null;
}

const STATUS_CONFIG: Record<
  ModerationStatus,
  { label: string; color: string; background: string }
> = {
  pending: {
    label: "Pendiente",
    color: "#F59E0B",
    background: "#FEF3C7",
  },
  reviewing: {
    label: "En revisión",
    color: "#2563EB",
    background: "#EFF6FF",
  },
  resolved: {
    label: "Resuelto",
    color: "#10B981",
    background: "#D1FAE5",
  },
  dismissed: {
    label: "Descartado",
    color: "#64748B",
    background: "#F1F5F9",
  },
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function StatusBadge({ status }: { status: ModerationStatus }) {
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

function getTargetTypeLabel(type: TargetType) {
  const labels: Record<TargetType, string> = {
    user: "Usuario",
    organization: "Organización",
    opportunity: "Oportunidad",
  };

  return labels[type];
}

function getOpportunityStatusLabel(status: string) {
  const labels: Record<string, string> = {
    draft: "Borrador",
    pending: "Pendiente de revisión",
    published: "Publicada",
    rejected: "Rechazada",
    closed: "Cerrada",
    finished: "Finalizada",
    blocked: "Bloqueada por moderación",
    removed: "Retirada de plataforma",
  };

  return labels[status] || "Estado no disponible";
}

function getModerationActionLabel(action: OpportunityModerationAction) {
  if (action === "block") return "Bloquear oportunidad";
  if (action === "remove") return "Retirar de plataforma";

  return "Restaurar oportunidad";
}

export function AdminModeration() {
  const { user } = useApp();

  const [reports, setReports] = useState<ModerationReport[]>([]);
  const [targetLabels, setTargetLabels] = useState<Record<string, TargetLabel>>(
    {}
  );
  const [opportunities, setOpportunities] = useState<
    Record<string, OpportunityModerationInfo>
  >({});

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    ModerationStatus | "all"
  >("all");

  const [selectedReport, setSelectedReport] =
    useState<ModerationReport | null>(null);
  const [resolutionNote, setResolutionNote] = useState("");
  const [pendingAction, setPendingAction] =
    useState<OpportunityModerationAction | null>(null);

  const loadReports = async () => {
    setLoading(true);

    const [
      reportsResponse,
      profilesResponse,
      organizationsResponse,
      opportunitiesResponse,
    ] = await Promise.all([
      supabase
        .from("moderation_reports")
        .select(
          "id, reporter_id, target_type, target_id, reason, details, status, resolution_note, created_at"
        )
        .order("created_at", { ascending: false }),

      supabase.from("profiles").select("id, full_name, email"),

      supabase.from("organizations").select("id, name"),

      supabase
        .from("opportunities")
        .select("id, title, status, moderation_reason"),
    ]);

    if (reportsResponse.error) {
      console.error(reportsResponse.error);
      toast.error("No se pudieron cargar los reportes.");
      setLoading(false);
      return;
    }

    if (profilesResponse.error) console.error(profilesResponse.error);
    if (organizationsResponse.error) console.error(organizationsResponse.error);
    if (opportunitiesResponse.error) console.error(opportunitiesResponse.error);

    const labels: Record<string, TargetLabel> = {};
    const opportunityMap: Record<string, OpportunityModerationInfo> = {};

    (profilesResponse.data || []).forEach((profile) => {
      labels[`user:${profile.id}`] = {
        title: profile.full_name,
        subtitle: profile.email,
      };
    });

    (organizationsResponse.data || []).forEach((organization) => {
      labels[`organization:${organization.id}`] = {
        title: organization.name,
        subtitle: "Organización registrada",
      };
    });

    (opportunitiesResponse.data || []).forEach((opportunity) => {
      const info: OpportunityModerationInfo = {
        id: opportunity.id,
        title: opportunity.title,
        status: opportunity.status,
        moderation_reason: opportunity.moderation_reason,
      };

      opportunityMap[opportunity.id] = info;
      labels[`opportunity:${opportunity.id}`] = {
        title: opportunity.title,
        subtitle: getOpportunityStatusLabel(opportunity.status),
      };
    });

    setReports((reportsResponse.data || []) as ModerationReport[]);
    setTargetLabels(labels);
    setOpportunities(opportunityMap);
    setLoading(false);
  };

  useEffect(() => {
    void loadReports();
  }, []);

  const activeReportCountByOpportunity = useMemo(() => {
    return reports.reduce<Record<string, number>>((totals, report) => {
      const isActive = report.status === "pending" || report.status === "reviewing";

      if (report.target_type === "opportunity" && isActive) {
        totals[report.target_id] = (totals[report.target_id] || 0) + 1;
      }

      return totals;
    }, {});
  }, [reports]);

  const filteredReports = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return reports.filter((report) => {
      const target =
        targetLabels[`${report.target_type}:${report.target_id}`];

      const matchesSearch = [
        report.reason,
        report.details,
        target?.title || "",
        target?.subtitle || "",
        getTargetTypeLabel(report.target_type),
      ]
        .join(" ")
        .toLowerCase()
        .includes(normalizedSearch);

      const matchesStatus =
        statusFilter === "all" || report.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [reports, search, statusFilter, targetLabels]);

  const totals = useMemo(
    () => ({
      pending: reports.filter((report) => report.status === "pending").length,
      reviewing: reports.filter((report) => report.status === "reviewing")
        .length,
      resolved: reports.filter((report) => report.status === "resolved")
        .length,
      dismissed: reports.filter((report) => report.status === "dismissed")
        .length,
    }),
    [reports]
  );

  const openReport = (report: ModerationReport) => {
    setSelectedReport(report);
    setResolutionNote(report.resolution_note || "");
    setPendingAction(null);
  };

  const closeReport = () => {
    if (saving) return;

    setSelectedReport(null);
    setResolutionNote("");
    setPendingAction(null);
  };

  const updateReport = async (status: ModerationStatus) => {
    if (!selectedReport || !user || saving) return;

    const requiresNote = status === "resolved" || status === "dismissed";
    const cleanNote = resolutionNote.trim();

    if (requiresNote && !cleanNote) {
      toast.error("Escribe una nota sobre la decisión tomada.");
      return;
    }

    setSaving(true);

    const updateData =
      status === "reviewing"
        ? {
            status,
            resolution_note: null,
            resolved_by: null,
          }
        : {
            status,
            resolution_note: cleanNote,
            resolved_by: user.id,
          };

    const { error } = await supabase
      .from("moderation_reports")
      .update(updateData)
      .eq("id", selectedReport.id);

    if (error) {
      console.error(error);
      toast.error("No se pudo actualizar el reporte.");
      setSaving(false);
      return;
    }

    const updatedReport: ModerationReport = {
      ...selectedReport,
      status,
      resolution_note: status === "reviewing" ? null : cleanNote,
    };

    setReports((current) =>
      current.map((report) =>
        report.id === selectedReport.id ? updatedReport : report
      )
    );

    if (status === "reviewing") {
      setSelectedReport(updatedReport);
      setResolutionNote("");
      setSaving(false);
      toast.success("Reporte marcado como en revisión.");
      return;
    }

    setSelectedReport(null);
    setResolutionNote("");
    setPendingAction(null);
    setSaving(false);

    toast.success(
      status === "resolved"
        ? "Reporte resuelto y cerrado."
        : "Reporte descartado y cerrado."
    );
  };

  const moderateOpportunity = async () => {
    if (
      !selectedReport ||
      selectedReport.target_type !== "opportunity" ||
      !pendingAction ||
      !user ||
      saving
    ) {
      return;
    }

    const needsReason = pendingAction !== "restore";
    const cleanReason = resolutionNote.trim();

    if (needsReason && !cleanReason) {
      toast.error("Escribe un motivo antes de realizar esta acción.");
      return;
    }

    setSaving(true);

    const { error: moderationError } = await supabase.rpc(
      "moderate_opportunity",
      {
        p_opportunity_id: selectedReport.target_id,
        p_action: pendingAction,
        p_reason: needsReason ? cleanReason : null,
      }
    );

    if (moderationError) {
      console.error(moderationError);
      toast.error("No se pudo aplicar la moderación a la oportunidad.");
      setSaving(false);
      return;
    }

    const actionText =
      pendingAction === "block"
        ? "Oportunidad bloqueada por moderación"
        : pendingAction === "remove"
          ? "Oportunidad retirada de la plataforma"
          : "Oportunidad restaurada por el administrador";

    const resolutionText = cleanReason
      ? `${actionText}. Motivo: ${cleanReason}`
      : actionText;

    if (pendingAction === "restore") {
      setSaving(false);
      setPendingAction(null);
      setSelectedReport(null);
      setResolutionNote("");
      toast.success(actionText);
      await loadReports();
      return;
    }

    const { error: reportError } = await supabase
      .from("moderation_reports")
      .update({
        status: "resolved",
        resolution_note: resolutionText,
        resolved_by: user.id,
      })
      .eq("target_type", "opportunity")
      .eq("target_id", selectedReport.target_id)
      .in("status", ["pending", "reviewing"]);

    if (reportError) {
      console.error(reportError);
      toast.error(
        "La oportunidad fue moderada, pero no se pudieron cerrar sus reportes."
      );
    } else {
      toast.success(`${actionText}. Los reportes activos fueron resueltos.`);
    }

    setSaving(false);
    setPendingAction(null);
    setSelectedReport(null);
    setResolutionNote("");
    await loadReports();
  };

  const selectedOpportunity =
    selectedReport?.target_type === "opportunity"
      ? opportunities[selectedReport.target_id]
      : null;

  const selectedOpportunityActiveReports = selectedReport
    ? activeReportCountByOpportunity[selectedReport.target_id] || 0
    : 0;

  const selectedReportIsActive =
    selectedReport?.status === "pending" ||
    selectedReport?.status === "reviewing";

  const selectedOpportunityCanBeRestored =
    selectedReport?.target_type === "opportunity" &&
    (selectedOpportunity?.status === "blocked" ||
      selectedOpportunity?.status === "removed");

  if (loading) {
    return (
      <div className="flex min-h-[420px] items-center justify-center">
        <LoaderCircle className="h-7 w-7 animate-spin text-[#2563EB]" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-extrabold text-[#0F172A]">
            Moderación de contenido
          </h1>

          <p className="text-sm text-slate-500">
            Revisa reportes y protege la plataforma cuando una oportunidad
            requiera intervención.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadReports()}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-50"
        >
          Actualizar
        </button>
      </div>

      <section className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
        <div className="flex items-start gap-3">
          <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />

          <div>
            <h2 className="font-bold text-amber-900">Criterio de alerta</h2>
            <p className="mt-1 text-sm leading-6 text-amber-800">
              Una oportunidad con 3 o más reportes activos se marca como
              revisión urgente. Bloquear o retirar conserva la evidencia y el
              historial de postulaciones.
            </p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <article className="rounded-2xl border border-slate-100 bg-white p-4">
          <p className="text-xl font-extrabold text-amber-500">
            {totals.pending}
          </p>
          <p className="text-xs text-slate-500">Pendientes</p>
        </article>

        <article className="rounded-2xl border border-slate-100 bg-white p-4">
          <p className="text-xl font-extrabold text-[#2563EB]">
            {totals.reviewing}
          </p>
          <p className="text-xs text-slate-500">En revisión</p>
        </article>

        <article className="rounded-2xl border border-slate-100 bg-white p-4">
          <p className="text-xl font-extrabold text-[#10B981]">
            {totals.resolved}
          </p>
          <p className="text-xs text-slate-500">Resueltos</p>
        </article>

        <article className="rounded-2xl border border-slate-100 bg-white p-4">
          <p className="text-xl font-extrabold text-slate-500">
            {totals.dismissed}
          </p>
          <p className="text-xs text-slate-500">Descartados</p>
        </article>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar por motivo, contenido o usuario..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-4 text-sm outline-none transition-all focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(event.target.value as ModerationStatus | "all")
          }
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-600 outline-none focus:border-[#2563EB]"
        >
          <option value="all">Todos los estados</option>
          <option value="pending">Pendientes</option>
          <option value="reviewing">En revisión</option>
          <option value="resolved">Resueltos</option>
          <option value="dismissed">Descartados</option>
        </select>
      </div>

      {filteredReports.length > 0 ? (
        <div className="space-y-3">
          {filteredReports.map((report) => {
            const target =
              targetLabels[`${report.target_type}:${report.target_id}`];
            const activeReports =
              report.target_type === "opportunity"
                ? activeReportCountByOpportunity[report.target_id] || 0
                : 0;
            const isUrgent = activeReports >= 3;
            const opportunity = opportunities[report.target_id];

            return (
              <article
                key={report.id}
                className={`cursor-pointer rounded-2xl border bg-white p-5 transition-shadow hover:shadow-md ${
                  isUrgent ? "border-red-200" : "border-slate-100"
                }`}
                onClick={() => openReport(report)}
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <StatusBadge status={report.status} />

                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-500">
                        {getTargetTypeLabel(report.target_type)}
                      </span>

                      {report.target_type === "opportunity" &&
                        activeReports > 0 && (
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                              isUrgent
                                ? "bg-red-100 text-red-600"
                                : "bg-amber-100 text-amber-700"
                            }`}
                          >
                            <TriangleAlert className="h-3.5 w-3.5" />
                            {isUrgent
                              ? `Urgente: ${activeReports} reportes activos`
                              : `${activeReports} reporte${
                                  activeReports === 1 ? "" : "s"
                                } activo${activeReports === 1 ? "" : "s"}`}
                          </span>
                        )}

                      {opportunity?.status === "blocked" && (
                        <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-700">
                          Oportunidad bloqueada
                        </span>
                      )}

                      {opportunity?.status === "removed" && (
                        <span className="rounded-full bg-red-100 px-2.5 py-1 text-xs font-bold text-red-600">
                          Retirada de plataforma
                        </span>
                      )}
                    </div>

                    <h2 className="text-base font-bold text-[#0F172A]">
                      {report.reason}
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      Reporte sobre:{" "}
                      <span className="font-semibold text-slate-700">
                        {target?.title || "Contenido no disponible"}
                      </span>
                    </p>

                    {report.details && (
                      <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">
                        {report.details}
                      </p>
                    )}
                  </div>

                  <p className="shrink-0 text-xs text-slate-400">
                    {formatDate(report.created_at)}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="rounded-3xl border border-slate-100 bg-white p-10 text-center">
          <ShieldAlert className="mx-auto mb-3 h-10 w-10 text-slate-300" />

          <h2 className="text-lg font-bold text-[#0F172A]">
            No hay reportes para mostrar
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Cuando un usuario reporte contenido, aparecerá aquí para revisión.
          </p>
        </div>
      )}

      {selectedReport && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <div className="mb-2 flex flex-wrap gap-2">
                  <StatusBadge status={selectedReport.status} />

                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-500">
                    {getTargetTypeLabel(selectedReport.target_type)}
                  </span>
                </div>

                <h2 className="text-lg font-extrabold text-[#0F172A]">
                  {selectedReport.reason}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeReport}
                disabled={saving}
                className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-100"
                aria-label="Cerrar reporte"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                  Contenido reportado
                </p>

                <p className="mt-1 font-semibold text-[#0F172A]">
                  {
                    targetLabels[
                      `${selectedReport.target_type}:${selectedReport.target_id}`
                    ]?.title
                  }
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  {
                    targetLabels[
                      `${selectedReport.target_type}:${selectedReport.target_id}`
                    ]?.subtitle
                  }
                </p>
              </div>

              {selectedReport.target_type === "opportunity" && (
                <section className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
                  <div className="flex items-start gap-3">
                    <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />

                    <div>
                      <h3 className="font-bold text-amber-900">
                        Moderación de la oportunidad
                      </h3>

                      <p className="mt-1 text-sm leading-6 text-amber-800">
                        {selectedOpportunity
                          ? `Estado actual: ${getOpportunityStatusLabel(
                              selectedOpportunity.status
                            )}.`
                          : "No se pudo consultar el estado actual de la oportunidad."}
                      </p>

                      {selectedOpportunityActiveReports > 0 && (
                        <p className="mt-2 text-sm font-semibold text-amber-900">
                          {selectedOpportunityActiveReports} reporte
                          {selectedOpportunityActiveReports === 1 ? "" : "s"}{" "}
                          activo
                          {selectedOpportunityActiveReports === 1 ? "" : "s"}
                          {selectedOpportunityActiveReports >= 3
                            ? " · Revisión urgente"
                            : ""}
                        </p>
                      )}

                      {selectedOpportunity?.moderation_reason && (
                        <p className="mt-2 text-sm leading-6 text-amber-800">
                          Motivo registrado: {selectedOpportunity.moderation_reason}
                        </p>
                      )}
                    </div>
                  </div>
                </section>
              )}

              <div>
                <p className="mb-2 text-sm font-bold text-[#0F172A]">
                  Detalle del reporte
                </p>

                <p className="rounded-xl border border-slate-100 bg-[#F8FAFC] p-4 text-sm leading-6 text-slate-600">
                  {selectedReport.details || "No se agregaron detalles."}
                </p>
              </div>

              {selectedReportIsActive ? (
                <>
                  <div>
                    <label className="mb-2 block text-sm font-bold text-[#0F172A]">
                      Nota de resolución o motivo de moderación
                    </label>

                    <textarea
                      rows={4}
                      value={resolutionNote}
                      onChange={(event) => setResolutionNote(event.target.value)}
                      placeholder="Describe la decisión tomada por el administrador..."
                      className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition-all focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/20"
                    />
                  </div>

                  {selectedReport.target_type === "opportunity" &&
                    selectedOpportunity &&
                    !selectedOpportunityCanBeRestored && (
                      <section className="rounded-2xl border border-slate-100 p-4">
                        <div className="mb-3">
                          <h3 className="font-bold text-[#0F172A]">
                            Acciones sobre la oportunidad
                          </h3>

                          <p className="mt-1 text-sm leading-6 text-slate-500">
                            Bloquear la oculta para estudiantes. Retirar la
                            conserva como evidencia, pero la saca de la plataforma.
                          </p>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                          <button
                            type="button"
                            onClick={() => setPendingAction("block")}
                            disabled={saving}
                            className="flex items-center justify-center gap-2 rounded-xl bg-amber-100 px-4 py-3 text-sm font-bold text-amber-800 transition-colors hover:bg-amber-200 disabled:opacity-50"
                          >
                            <Ban className="h-4 w-4" />
                            Bloquear oportunidad
                          </button>

                          <button
                            type="button"
                            onClick={() => setPendingAction("remove")}
                            disabled={saving}
                            className="flex items-center justify-center gap-2 rounded-xl bg-red-100 px-4 py-3 text-sm font-bold text-red-600 transition-colors hover:bg-red-200 disabled:opacity-50"
                          >
                            <Trash2 className="h-4 w-4" />
                            Retirar de plataforma
                          </button>
                        </div>
                      </section>
                    )}

                  {selectedReport.target_type === "opportunity" &&
                    selectedOpportunityCanBeRestored && (
                      <section className="rounded-2xl border border-blue-200 bg-blue-50 p-4">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <h3 className="font-bold text-[#0F172A]">
                              Oportunidad moderada
                            </h3>

                            <p className="mt-1 text-sm leading-6 text-slate-600">
                              Esta oportunidad está bloqueada o retirada. Puedes
                              restaurarla sin reabrir este reporte.
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => setPendingAction("restore")}
                            disabled={saving}
                            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-[#1D4ED8] disabled:opacity-50"
                          >
                            <RotateCcw className="h-4 w-4" />
                            Restaurar oportunidad
                          </button>
                        </div>
                      </section>
                    )}

                  {selectedReport.status === "pending" ? (
                    <div className="grid gap-3 sm:grid-cols-3">
                      <button
                        type="button"
                        onClick={() => void updateReport("reviewing")}
                        disabled={saving}
                        className="flex items-center justify-center gap-2 rounded-xl bg-[#EFF6FF] px-3 py-3 text-sm font-bold text-[#2563EB] transition-colors hover:bg-blue-100 disabled:opacity-50"
                      >
                        <Clock3 className="h-4 w-4" />
                        Marcar en revisión
                      </button>

                      <button
                        type="button"
                        onClick={() => void updateReport("resolved")}
                        disabled={saving}
                        className="flex items-center justify-center gap-2 rounded-xl bg-[#10B981] px-3 py-3 text-sm font-bold text-white transition-colors hover:bg-[#059669] disabled:opacity-50"
                      >
                        {saving ? (
                          <LoaderCircle className="h-4 w-4 animate-spin" />
                        ) : (
                          <CheckCircle2 className="h-4 w-4" />
                        )}
                        Resolver reporte
                      </button>

                      <button
                        type="button"
                        onClick={() => void updateReport("dismissed")}
                        disabled={saving}
                        className="flex items-center justify-center gap-2 rounded-xl bg-red-100 px-3 py-3 text-sm font-bold text-red-600 transition-colors hover:bg-red-200 disabled:opacity-50"
                      >
                        <XCircle className="h-4 w-4" />
                        Descartar
                      </button>
                    </div>
                  ) : (
                    <div className="grid gap-3 sm:grid-cols-2">
                      <button
                        type="button"
                        onClick={() => void updateReport("resolved")}
                        disabled={saving}
                        className="flex items-center justify-center gap-2 rounded-xl bg-[#10B981] px-3 py-3 text-sm font-bold text-white transition-colors hover:bg-[#059669] disabled:opacity-50"
                      >
                        {saving ? (
                          <LoaderCircle className="h-4 w-4 animate-spin" />
                        ) : (
                          <CheckCircle2 className="h-4 w-4" />
                        )}
                        Resolver reporte
                      </button>

                      <button
                        type="button"
                        onClick={() => void updateReport("dismissed")}
                        disabled={saving}
                        className="flex items-center justify-center gap-2 rounded-xl bg-red-100 px-3 py-3 text-sm font-bold text-red-600 transition-colors hover:bg-red-200 disabled:opacity-50"
                      >
                        <XCircle className="h-4 w-4" />
                        Descartar
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <section className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                    <div className="flex items-start gap-3">
                      {selectedReport.status === "resolved" ? (
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#10B981]" />
                      ) : (
                        <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-slate-500" />
                      )}

                      <div>
                        <h3 className="font-bold text-[#0F172A]">
                          Caso cerrado
                        </h3>

                        <p className="mt-1 text-sm leading-6 text-slate-600">
                          {selectedReport.status === "resolved"
                            ? "Este reporte fue resuelto. Ya no tiene acciones pendientes."
                            : "Este reporte fue descartado. Ya no tiene acciones pendientes."}
                        </p>
                      </div>
                    </div>

                    {selectedReport.resolution_note && (
                      <div className="mt-4 border-t border-slate-200 pt-4">
                        <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                          Nota registrada
                        </p>

                        <p className="mt-1 text-sm leading-6 text-slate-600">
                          {selectedReport.resolution_note}
                        </p>
                      </div>
                    )}
                  </section>

                  {selectedReport.target_type === "opportunity" &&
                    selectedOpportunityCanBeRestored && (
                      <section className="rounded-2xl border border-blue-200 bg-blue-50 p-4">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <h3 className="font-bold text-[#0F172A]">
                              Oportunidad moderada
                            </h3>

                            <p className="mt-1 text-sm leading-6 text-slate-600">
                              Esta oportunidad está bloqueada o retirada. Puedes
                              restaurarla sin reabrir este reporte.
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => setPendingAction("restore")}
                            disabled={saving}
                            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-[#1D4ED8] disabled:opacity-50"
                          >
                            <RotateCcw className="h-4 w-4" />
                            Restaurar oportunidad
                          </button>
                        </div>
                      </section>
                    )}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {pendingAction && selectedReport && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <section className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-start gap-3">
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                  pendingAction === "remove"
                    ? "bg-red-100"
                    : pendingAction === "block"
                      ? "bg-amber-100"
                      : "bg-blue-100"
                }`}
              >
                {pendingAction === "remove" ? (
                  <Trash2 className="h-5 w-5 text-red-600" />
                ) : pendingAction === "block" ? (
                  <Ban className="h-5 w-5 text-amber-700" />
                ) : (
                  <RotateCcw className="h-5 w-5 text-[#2563EB]" />
                )}
              </div>

              <div>
                <h2 className="text-lg font-extrabold text-[#0F172A]">
                  ¿{getModerationActionLabel(pendingAction)}?
                </h2>

                <p className="mt-1 text-sm leading-6 text-slate-500">
                  {pendingAction === "block"
                    ? "La oportunidad dejará de ser visible y no aceptará nuevas postulaciones."
                    : pendingAction === "remove"
                      ? "La oportunidad será retirada de la plataforma, pero su historial se conservará para auditoría."
                      : "La oportunidad recuperará el estado que tenía antes de la moderación."}
                </p>
              </div>
            </div>

            {pendingAction !== "restore" && !resolutionNote.trim() && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <p className="text-sm text-amber-800">
                  Antes de confirmar, escribe el motivo en la nota de resolución.
                </p>
              </div>
            )}

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setPendingAction(null)}
                disabled={saving}
                className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-bold text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={() => void moderateOpportunity()}
                disabled={saving || (pendingAction !== "restore" && !resolutionNote.trim())}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold text-white transition-colors disabled:opacity-50 ${
                  pendingAction === "remove"
                    ? "bg-red-500 hover:bg-red-600"
                    : pendingAction === "block"
                      ? "bg-amber-500 hover:bg-amber-600"
                      : "bg-[#2563EB] hover:bg-[#1D4ED8]"
                }`}
              >
                {saving ? (
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                ) : null}
                Confirmar
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
