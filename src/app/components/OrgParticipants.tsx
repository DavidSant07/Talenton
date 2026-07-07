import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  GraduationCap,
  LoaderCircle,
  MapPin,
  Search,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { useApp } from "../context/AppContext";
import { supabase } from "../lib/supabase";

type ParticipantStatus = "accepted" | "finished";
type FilterStatus = "all" | ParticipantStatus;

interface Participant {
  id: string;
  opportunityId: string;
  name: string;
  career: string;
  university: string;
  skills: string[];
  talentScore: number;
  impactScore: number;
  availability: string;
  status: ParticipantStatus;
  createdAt: string;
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

  return "No se pudo actualizar la participación.";
}

export function OrgParticipants() {
  const { opportunities } = useApp();

  const [participants, setParticipants] = useState<Participant[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterStatus>("all");

  const opportunityMap = useMemo(
    () =>
      new Map(
        opportunities.map((opportunity) => [opportunity.id, opportunity])
      ),
    [opportunities]
  );

  useEffect(() => {
    let active = true;

    const loadParticipants = async () => {
      setLoading(true);

      const { data, error } = await supabase
        .from("applications")
        .select("*")
        .in("status", ["accepted", "finished"])
        .order("created_at", { ascending: false });

      if (!active) return;

      if (error) {
        console.error("Error cargando participantes:", error);
        toast.error(
          error.message || "No se pudieron cargar los participantes."
        );
        setLoading(false);
        return;
      }

      const formattedParticipants: Participant[] = (data || []).map(
        (item) => {
          const row = item as Record<string, unknown>;

          return {
            id: String(row.id || ""),
            opportunityId: String(row.opportunity_id || ""),
            name: String(
              row.student_name ||
                row.full_name ||
                row.name ||
                "Estudiante"
            ),
            career: String(
              row.student_career ||
                row.career ||
                "Carrera no especificada"
            ),
            university: String(
              row.student_university ||
                row.university ||
                "Universidad no especificada"
            ),
            skills: Array.isArray(row.skills)
              ? row.skills.map(String)
              : [],
            talentScore: Number(row.talent_score || 0),
            impactScore: Number(row.impact_score || 0),
            availability: String(
              row.availability || "No especificada"
            ),
            status: row.status as ParticipantStatus,
            createdAt: String(row.created_at || ""),
          };
        }
      );

      setParticipants(formattedParticipants);
      setLoading(false);
    };

    void loadParticipants();

    return () => {
      active = false;
    };
  }, []);

  const filteredParticipants = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();

    return participants.filter((participant) => {
      const matchesFilter =
        filter === "all" || participant.status === filter;

      const opportunity = opportunityMap.get(participant.opportunityId);

      const searchableText = [
        participant.name,
        participant.career,
        participant.university,
        opportunity?.title || "",
      ]
        .join(" ")
        .toLowerCase();

      return matchesFilter && searchableText.includes(searchTerm);
    });
  }, [filter, opportunityMap, participants, search]);

  const acceptedCount = participants.filter(
    (participant) => participant.status === "accepted"
  ).length;

  const finishedCount = participants.filter(
    (participant) => participant.status === "finished"
  ).length;

  const finishParticipation = async (participantId: string) => {
    setUpdatingId(participantId);

    try {
      const { error } = await supabase
        .from("applications")
        .update({ status: "finished" })
        .eq("id", participantId);

      if (error) {
        throw error;
      }

      setParticipants((current) =>
        current.map((participant) =>
          participant.id === participantId
            ? { ...participant, status: "finished" }
            : participant
        )
      );

      toast.success("Participación marcada como finalizada.");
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

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <section>
        <h2 className="text-2xl font-extrabold text-[#0F172A]">
          Participantes
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Gestiona a los talentos aceptados en las oportunidades de tu
          organización.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <SummaryCard
          label="Participantes activos"
          value={acceptedCount}
          icon={Users}
          color="#2563EB"
          background="#EFF6FF"
        />

        <SummaryCard
          label="Participaciones finalizadas"
          value={finishedCount}
          icon={CheckCircle2}
          color="#10B981"
          background="#D1FAE5"
        />

        <SummaryCard
          label="Total de participantes"
          value={participants.length}
          icon={GraduationCap}
          color="#8B5CF6"
          background="#EDE9FE"
        />
      </section>

      <section className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar participante u oportunidad"
              className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition-all focus:border-[#10B981] focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div className="flex rounded-xl bg-slate-100 p-1">
            {(
              [
                ["all", "Todos"],
                ["accepted", "Activos"],
                ["finished", "Finalizados"],
              ] as Array<[FilterStatus, string]>
            ).map(([value, label]) => (
              <button
                type="button"
                key={value}
                onClick={() => setFilter(value)}
                className={`rounded-lg px-3 py-2 text-xs font-bold transition-all ${
                  filter === value
                    ? "bg-white text-[#0F172A] shadow-sm"
                    : "text-slate-500 hover:text-[#0F172A]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {filteredParticipants.length === 0 ? (
          <div className="py-16 text-center">
            <Users className="mx-auto mb-3 h-10 w-10 text-slate-300" />

            <h3 className="font-bold text-[#0F172A]">
              No hay participantes para mostrar
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Los estudiantes aparecerán aquí cuando aceptes su postulación.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredParticipants.map((participant) => {
              const opportunity = opportunityMap.get(
                participant.opportunityId
              );

              const isFinished = participant.status === "finished";
              const isUpdating = updatingId === participant.id;

              return (
                <article
                  key={participant.id}
                  className="rounded-2xl border border-slate-100 p-5 transition-shadow hover:shadow-sm"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="flex min-w-0 gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#7C3AED] text-sm font-bold text-white">
                        {getInitials(participant.name)}
                      </div>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-bold text-[#0F172A]">
                            {participant.name}
                          </h3>

                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                              isFinished
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-blue-50 text-[#2563EB]"
                            }`}
                          >
                            {isFinished ? "Finalizado" : "Activo"}
                          </span>
                        </div>

                        <p className="mt-1 text-sm text-slate-500">
                          {participant.career} · {participant.university}
                        </p>

                        <p className="mt-2 text-sm font-semibold text-[#0F172A]">
                          {opportunity?.title || "Oportunidad no disponible"}
                        </p>

                        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5" />
                            {opportunity?.area || "Área no especificada"}
                          </span>

                          <span className="flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            {opportunity?.hours || 0} horas estimadas
                          </span>

                          <span>
                            Score de talento: {participant.talentScore}
                          </span>
                        </div>

                        {participant.skills.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {participant.skills.slice(0, 6).map((skill) => (
                              <span
                                key={skill}
                                className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {!isFinished && (
                      <button
                        type="button"
                        disabled={isUpdating}
                        onClick={() =>
                          void finishParticipation(participant.id)
                        }
                        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#10B981] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#059669] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {isUpdating ? (
                          <LoaderCircle className="h-4 w-4 animate-spin" />
                        ) : (
                          <CheckCircle2 className="h-4 w-4" />
                        )}

                        {isUpdating
                          ? "Actualizando..."
                          : "Finalizar participación"}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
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
  icon: typeof Users;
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
