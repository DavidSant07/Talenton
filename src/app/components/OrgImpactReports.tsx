import { useEffect, useMemo, useState } from "react";
import {
  Award,
  BarChart3,
  Briefcase,
  CheckCircle2,
  Clock,
  FileText,
  LoaderCircle,
  Target,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useApp } from "../context/AppContext";
import { supabase } from "../lib/supabase";

interface ReportApplication {
  id: string;
  opportunityId: string;
  status: string;
}

function shortenText(text: string, maxLength = 18) {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength)}…`;
}

function MetricCard({
  label,
  value,
  icon: Icon,
  color,
  background,
}: {
  label: string;
  value: string;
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

export function OrgImpactReports() {
  const { user, opportunities } = useApp();

  const [applications, setApplications] = useState<ReportApplication[]>([]);
  const [loading, setLoading] = useState(true);

  const organizationName = user?.name || "";

  const myOpportunities = useMemo(
    () =>
      opportunities.filter(
        (opportunity) => opportunity.org === organizationName
      ),
    [opportunities, organizationName]
  );

  const myOpportunityIds = useMemo(
    () => myOpportunities.map((opportunity) => opportunity.id),
    [myOpportunities]
  );

  useEffect(() => {
    let active = true;

    const loadApplications = async () => {
      if (myOpportunityIds.length === 0) {
        if (active) {
          setApplications([]);
          setLoading(false);
        }

        return;
      }

      setLoading(true);

      const { data, error } = await supabase
        .from("applications")
        .select("id, opportunity_id, status")
        .in("opportunity_id", myOpportunityIds);

      if (!active) return;

      if (error) {
        console.error("Error cargando reportes:", error);
        setApplications([]);
        setLoading(false);
        return;
      }

      const formattedApplications: ReportApplication[] = (data || []).map(
        (item) => ({
          id: String(item.id),
          opportunityId: String(item.opportunity_id),
          status: String(item.status),
        })
      );

      setApplications(formattedApplications);
      setLoading(false);
    };

    void loadApplications();

    return () => {
      active = false;
    };
  }, [myOpportunityIds]);

  const acceptedApplicants = useMemo(
    () =>
      applications.filter((application) => application.status === "accepted"),
    [applications]
  );

  const finishedApplicants = useMemo(
    () =>
      applications.filter((application) => application.status === "finished"),
    [applications]
  );

  const reviewingCount = useMemo(
    () =>
      applications.filter((application) => application.status === "reviewing")
        .length,
    [applications]
  );

  const activeParticipants = acceptedApplicants.length;
  const completedParticipants = finishedApplicants.length;

  const totalCommittedHours = useMemo(() => {
    return [...acceptedApplicants, ...finishedApplicants].reduce(
      (total, application) => {
        const opportunity = myOpportunities.find(
          (item) => item.id === application.opportunityId
        );

        return total + Number(opportunity?.hours || 0);
      },
      0
    );
  }, [acceptedApplicants, finishedApplicants, myOpportunities]);

  const completedProjects = useMemo(
    () =>
      myOpportunities.filter(
        (opportunity) => String(opportunity.status) === "finished"
      ).length,
    [myOpportunities]
  );

  const opportunityChartData = useMemo(() => {
    return myOpportunities.map((opportunity) => {
      const applicationsForOpportunity = applications.filter(
        (application) => application.opportunityId === opportunity.id
      );

      const selected = applicationsForOpportunity.filter(
        (application) =>
          application.status === "accepted" ||
          application.status === "finished"
      ).length;

      return {
        name: shortenText(opportunity.title),
        postulaciones: applicationsForOpportunity.length,
        seleccionados: selected,
      };
    });
  }, [applications, myOpportunities]);

  const impactByArea = useMemo(() => {
    const areaMap = new Map<string, number>();

    [...acceptedApplicants, ...finishedApplicants].forEach(
      (application) => {
        const opportunity = myOpportunities.find(
          (item) => item.id === application.opportunityId
        );

        if (!opportunity) return;

        const area = opportunity.area || "Sin área";
        const currentHours = areaMap.get(area) || 0;

        areaMap.set(
          area,
          currentHours + Number(opportunity.hours || 0)
        );
      }
    );

    return Array.from(areaMap.entries())
      .map(([area, hours]) => ({ area, hours }))
      .sort((first, second) => second.hours - first.hours);
  }, [acceptedApplicants, finishedApplicants, myOpportunities]);

  if (loading) {
    return (
      <div className="flex min-h-[420px] items-center justify-center">
        <LoaderCircle className="h-7 w-7 animate-spin text-[#10B981]" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <section>
        <h2 className="text-2xl font-extrabold text-[#0F172A]">
          Reportes de impacto
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Visualiza el impacto generado por las oportunidades de tu
          organización.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <MetricCard
          label="Oportunidades creadas"
          value={String(myOpportunities.length)}
          icon={Briefcase}
          color="#2563EB"
          background="#EFF6FF"
        />

        <MetricCard
          label="Postulaciones recibidas"
          value={String(applications.length)}
          icon={FileText}
          color="#8B5CF6"
          background="#EDE9FE"
        />

        <MetricCard
          label="Participantes activos"
          value={String(activeParticipants)}
          icon={Users}
          color="#10B981"
          background="#D1FAE5"
        />

        <MetricCard
          label="Horas comprometidas"
          value={`${totalCommittedHours} h`}
          icon={Clock}
          color="#F59E0B"
          background="#FEF3C7"
        />

        <MetricCard
          label="Proyectos finalizados"
          value={String(completedProjects)}
          icon={Award}
          color="#EC4899"
          background="#FCE7F3"
        />
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <article className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-[#2563EB]" />

            <div>
              <h3 className="font-bold text-[#0F172A]">
                Postulaciones por oportunidad
              </h3>

              <p className="text-sm text-slate-500">
                Comparación entre postulaciones y talentos seleccionados.
              </p>
            </div>
          </div>

          {opportunityChartData.length === 0 ? (
            <EmptyChart message="Publica una oportunidad para comenzar a generar reportes." />
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={opportunityChartData} barCategoryGap="25%">
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: "#64748B" }}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: "#64748B" }}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip
                  contentStyle={{
                    border: "none",
                    borderRadius: 12,
                    fontSize: 12,
                    boxShadow: "0 8px 24px rgba(15, 23, 42, 0.10)",
                  }}
                />

                <Bar
                  dataKey="postulaciones"
                  name="Postulaciones"
                  fill="#2563EB"
                  radius={[5, 5, 0, 0]}
                />

                <Bar
                  dataKey="seleccionados"
                  name="Seleccionados"
                  fill="#10B981"
                  radius={[5, 5, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </article>

        <article className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-2">
            <Target className="h-5 w-5 text-[#10B981]" />

            <div>
              <h3 className="font-bold text-[#0F172A]">
                Horas de impacto por área
              </h3>

              <p className="text-sm text-slate-500">
                Horas comprometidas por participantes aceptados o finalizados.
              </p>
            </div>
          </div>

          {impactByArea.length === 0 ? (
            <EmptyChart message="Aún no hay participantes aceptados o finalizados." />
          ) : (
            <div className="space-y-4">
              {impactByArea.map((item) => {
                const maximumHours = Math.max(
                  ...impactByArea.map((area) => area.hours),
                  1
                );

                const percentage = Math.round(
                  (item.hours / maximumHours) * 100
                );

                return (
                  <div key={item.area}>
                    <div className="mb-1.5 flex items-center justify-between gap-3">
                      <span className="text-sm font-semibold text-[#0F172A]">
                        {item.area}
                      </span>

                      <span className="text-sm font-bold text-[#10B981]">
                        {item.hours} h
                      </span>
                    </div>

                    <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-[#10B981]"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </article>
      </section>

      <section className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 text-[#10B981]" />

          <div>
            <h3 className="font-bold text-[#0F172A]">
              Resumen de participación
            </h3>

            <p className="text-sm text-slate-500">
              Estado actual de los talentos vinculados a tus oportunidades.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <SummaryItem
            label="En revisión"
            value={reviewingCount}
            color="text-[#2563EB]"
            background="bg-blue-50"
          />

          <SummaryItem
            label="Participantes activos"
            value={activeParticipants}
            color="text-[#10B981]"
            background="bg-emerald-50"
          />

          <SummaryItem
            label="Participaciones finalizadas"
            value={completedParticipants}
            color="text-[#8B5CF6]"
            background="bg-violet-50"
          />
        </div>
      </section>
    </div>
  );
}

function EmptyChart({ message }: { message: string }) {
  return (
    <div className="flex h-[280px] items-center justify-center rounded-2xl bg-slate-50 px-6 text-center text-sm leading-6 text-slate-400">
      {message}
    </div>
  );
}

function SummaryItem({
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
    <div className={`rounded-2xl p-5 ${background}`}>
      <p className={`text-3xl font-extrabold ${color}`}>{value}</p>
      <p className="mt-1 text-sm text-slate-600">{label}</p>
    </div>
  );
}
