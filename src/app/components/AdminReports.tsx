import { useMemo, type ReactNode } from "react";
import {
  BarChart3,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock3,
  FileText,
  GraduationCap,
  TrendingUp,
  Users,
  XCircle,
} from "lucide-react";
import { useApp } from "../context/AppContext";

function getPercentage(value: number, total: number) {
  if (total <= 0) return 0;

  return Math.round((value / total) * 100);
}

function MetricCard({
  title,
  value,
  description,
  icon: Icon,
  color,
  background,
}: {
  title: string;
  value: string;
  description: string;
  icon: typeof Users;
  color: string;
  background: string;
}) {
  return (
    <article className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
      <div
        className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl"
        style={{ backgroundColor: background }}
      >
        <Icon className="h-5 w-5" style={{ color }} />
      </div>

      <p className="text-2xl font-extrabold text-[#0F172A]">{value}</p>
      <p className="mt-1 text-sm font-semibold text-slate-700">{title}</p>
      <p className="mt-1 text-xs leading-5 text-slate-400">{description}</p>
    </article>
  );
}

function ReportCard({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
      <h2 className="mb-5 text-base font-bold text-[#0F172A]">{title}</h2>
      {children}
    </section>
  );
}

function ProgressRow({
  label,
  value,
  total,
  color,
}: {
  label: string;
  value: number;
  total: number;
  color: string;
}) {
  const percentage = getPercentage(value, total);

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3 text-sm">
        <span className="text-slate-600">{label}</span>

        <span className="font-bold text-[#0F172A]">
          {value} <span className="font-normal text-slate-400">({percentage}%)</span>
        </span>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${percentage}%`,
            backgroundColor: color,
          }}
        />
      </div>
    </div>
  );
}

function EmptyReport() {
  return (
    <div className="rounded-2xl bg-slate-50 p-6 text-center">
      <BarChart3 className="mx-auto mb-2 h-8 w-8 text-slate-300" />

      <p className="text-sm font-semibold text-slate-500">
        Aún no hay datos suficientes.
      </p>

      <p className="mt-1 text-xs leading-5 text-slate-400">
        Los reportes crecerán cuando se registren usuarios, organizaciones y oportunidades.
      </p>
    </div>
  );
}

export function AdminReports() {
  const { userRecords, orgRecords, opportunities, applications } = useApp();

  const report = useMemo(() => {
    const students = userRecords.filter((user) => user.role === "student");
    const organizations = userRecords.filter((user) => user.role === "org");
    const admins = userRecords.filter((user) => user.role === "admin");

    const activeStudents = students.filter(
      (user) => user.status === "active"
    ).length;

    const approvedOrganizations = orgRecords.filter(
      (organization) => organization.status === "approved"
    ).length;

    const pendingOrganizations = orgRecords.filter(
      (organization) => organization.status === "pending"
    ).length;

    const publishedOpportunities = opportunities.filter(
      (opportunity) => opportunity.status === "published"
    ).length;

    const pendingOpportunities = opportunities.filter(
      (opportunity) => opportunity.status === "pending"
    ).length;

    const rejectedOpportunities = opportunities.filter(
      (opportunity) => opportunity.status === "rejected"
    ).length;

    const reviewingApplications = applications.filter(
      (application) => application.status === "reviewing"
    ).length;

    const acceptedApplications = applications.filter(
      (application) =>
        application.status === "accepted" ||
        application.status === "finished"
    ).length;

    const rejectedApplications = applications.filter(
      (application) => application.status === "rejected"
    ).length;

    const opportunityById = new Map(
      opportunities.map((opportunity) => [opportunity.id, opportunity])
    );

    const committedHours = applications
      .filter(
        (application) =>
          application.status === "accepted" ||
          application.status === "finished"
      )
      .reduce((total, application) => {
        return total + (opportunityById.get(application.opportunityId)?.hours || 0);
      }, 0);

    const applicationsPerOpportunity =
      opportunities.length > 0
        ? (applications.length / opportunities.length).toFixed(1)
        : "0";

    const acceptanceRate = getPercentage(
      acceptedApplications,
      applications.length
    );

    const organizationRanking = orgRecords
      .map((organization) => {
        const organizationOpportunities = opportunities.filter(
          (opportunity) => opportunity.org === organization.name
        );

        const organizationOpportunityIds = new Set(
          organizationOpportunities.map((opportunity) => opportunity.id)
        );

        const organizationApplications = applications.filter((application) =>
          organizationOpportunityIds.has(application.opportunityId)
        );

        return {
          id: organization.id,
          name: organization.name,
          opportunities: organizationOpportunities.length,
          applications: organizationApplications.length,
        };
      })
      .sort((first, second) => {
        if (second.applications !== first.applications) {
          return second.applications - first.applications;
        }

        return second.opportunities - first.opportunities;
      })
      .slice(0, 5);

    return {
      students,
      organizations,
      admins,
      activeStudents,
      approvedOrganizations,
      pendingOrganizations,
      publishedOpportunities,
      pendingOpportunities,
      rejectedOpportunities,
      reviewingApplications,
      acceptedApplications,
      rejectedApplications,
      committedHours,
      applicationsPerOpportunity,
      acceptanceRate,
      organizationRanking,
    };
  }, [applications, opportunities, orgRecords, userRecords]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-extrabold text-[#0F172A]">
          Reportes de impacto
        </h1>

        <p className="text-sm text-slate-500">
          Métricas calculadas con los datos reales registrados en TALENTON.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <MetricCard
          title="Usuarios registrados"
          value={String(userRecords.length)}
          description={`${report.activeStudents} estudiantes activos`}
          icon={Users}
          color="#2563EB"
          background="#EFF6FF"
        />

        <MetricCard
          title="Organizaciones aprobadas"
          value={String(report.approvedOrganizations)}
          description={`${report.pendingOrganizations} pendientes de revisión`}
          icon={Building2}
          color="#10B981"
          background="#D1FAE5"
        />

        <MetricCard
          title="Oportunidades publicadas"
          value={String(report.publishedOpportunities)}
          description={`${report.pendingOpportunities} esperando aprobación`}
          icon={Briefcase}
          color="#F59E0B"
          background="#FEF3C7"
        />

        <MetricCard
          title="Horas comprometidas"
          value={`${report.committedHours} h`}
          description="Según postulaciones aceptadas"
          icon={Clock3}
          color="#8B5CF6"
          background="#EDE9FE"
        />
      </div>

      {userRecords.length === 0 ? (
        <EmptyReport />
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <ReportCard title="Usuarios por tipo">
            <div className="space-y-5">
              <ProgressRow
                label="Estudiantes"
                value={report.students.length}
                total={userRecords.length}
                color="#2563EB"
              />

              <ProgressRow
                label="Organizaciones"
                value={report.organizations.length}
                total={userRecords.length}
                color="#10B981"
              />

              <ProgressRow
                label="Administradores"
                value={report.admins.length}
                total={userRecords.length}
                color="#8B5CF6"
              />
            </div>
          </ReportCard>

          <ReportCard title="Estado de oportunidades">
            <div className="space-y-5">
              <ProgressRow
                label="Publicadas"
                value={report.publishedOpportunities}
                total={opportunities.length}
                color="#10B981"
              />

              <ProgressRow
                label="Pendientes"
                value={report.pendingOpportunities}
                total={opportunities.length}
                color="#F59E0B"
              />

              <ProgressRow
                label="Rechazadas"
                value={report.rejectedOpportunities}
                total={opportunities.length}
                color="#EF4444"
              />
            </div>
          </ReportCard>

          <ReportCard title="Estado de postulaciones">
            <div className="space-y-5">
              <ProgressRow
                label="En revisión"
                value={report.reviewingApplications}
                total={applications.length}
                color="#2563EB"
              />

              <ProgressRow
                label="Aceptadas o finalizadas"
                value={report.acceptedApplications}
                total={applications.length}
                color="#10B981"
              />

              <ProgressRow
                label="Rechazadas"
                value={report.rejectedApplications}
                total={applications.length}
                color="#EF4444"
              />
            </div>
          </ReportCard>

          <ReportCard title="Indicadores de participación">
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-xl bg-[#EFF6FF] p-4">
                <GraduationCap className="mb-2 h-5 w-5 text-[#2563EB]" />

                <p className="text-2xl font-extrabold text-[#0F172A]">
                  {report.acceptanceRate}%
                </p>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Tasa de aceptación de postulaciones
                </p>
              </div>

              <div className="rounded-xl bg-[#D1FAE5] p-4">
                <TrendingUp className="mb-2 h-5 w-5 text-[#10B981]" />

                <p className="text-2xl font-extrabold text-[#0F172A]">
                  {report.applicationsPerOpportunity}
                </p>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Postulaciones por oportunidad
                </p>
              </div>

              <div className="rounded-xl bg-[#FEF3C7] p-4">
                <FileText className="mb-2 h-5 w-5 text-[#F59E0B]" />

                <p className="text-2xl font-extrabold text-[#0F172A]">
                  {applications.length}
                </p>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Postulaciones registradas
                </p>
              </div>

              <div className="rounded-xl bg-[#FEE2E2] p-4">
                <CheckCircle2 className="mb-2 h-5 w-5 text-[#EF4444]" />

                <p className="text-2xl font-extrabold text-[#0F172A]">
                  {report.acceptedApplications}
                </p>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Talentos seleccionados
                </p>
              </div>
            </div>
          </ReportCard>
        </div>
      )}

      <ReportCard title="Organizaciones con mayor participación">
        {report.organizationRanking.length > 0 ? (
          <div className="space-y-3">
            {report.organizationRanking.map((organization, index) => (
              <article
                key={organization.id}
                className="flex items-center gap-3 rounded-xl bg-slate-50 p-4"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0F172A] text-sm font-extrabold text-white">
                  {index + 1}
                </span>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-[#0F172A]">
                    {organization.name}
                  </p>

                  <p className="text-xs text-slate-500">
                    {organization.opportunities} oportunidad(es) publicada(s)
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-lg font-extrabold text-[#2563EB]">
                    {organization.applications}
                  </p>

                  <p className="text-xs text-slate-400">postulaciones</p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyReport />
        )}
      </ReportCard>
    </div>
  );
}

