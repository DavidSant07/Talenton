import { useMemo, useState } from "react";
import { motion } from "motion/react";
import {
  AlertCircle,
  Award,
  BarChart2,
  Briefcase,
  Building2,
  CheckCircle,
  Clock,
  Home,
  Inbox,
  Menu,
  Plus,
  Settings,
  TrendingUp,
  Users,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useApp } from "../context/AppContext";
import { NotifBell } from "./NotifBell";
import { OrgApplicants } from "./OrgApplicants";
import { PublishOpportunity } from "./PublishOpportunity";
import { OrgOpportunities } from "./OrgOpportunities";
import { OrgProfile } from "./OrgProfile";
import { OrgParticipants } from "./OrgParticipants";
import { OrgImpactReports } from "./OrgImpactReports";
import { OrgSettings } from "./OrgSettings";
import { DashboardAccountMenu } from "./DashboardAccountMenu";


type OrgDashboardTab =
  | "inicio"
  | "org"
  | "publicar"
  | "mis-oportunidades"
  | "postulantes"
  | "participantes"
  | "reportes"
  | "config";

interface NavItem {
  icon: LucideIcon;
  label: string;
  id: OrgDashboardTab;
}

interface StatCard {
  label: string;
  value: string;
  icon: LucideIcon;
  color: string;
  background: string;
}

interface QuickAction {
  label: string;
  icon: LucideIcon;
  color: string;
  background: string;
  tab: OrgDashboardTab;
}

const NAV_ITEMS: NavItem[] = [
  { icon: Home, label: "Inicio", id: "inicio" },
  { icon: Building2, label: "Mi organización", id: "org" },
  { icon: Plus, label: "Publicar oportunidad", id: "publicar" },
  { icon: Briefcase, label: "Mis oportunidades", id: "mis-oportunidades" },
  { icon: Inbox, label: "Postulantes", id: "postulantes" },
  { icon: Users, label: "Participantes", id: "participantes" },
  { icon: BarChart2, label: "Reportes de impacto", id: "reportes" },
  { icon: Settings, label: "Configuración", id: "config" },
];

const QUICK_ACTIONS: QuickAction[] = [
  {
    label: "Publicar oportunidad",
    color: "#10B981",
    background: "#D1FAE5",
    icon: Plus,
    tab: "publicar",
  },
  {
    label: "Ver postulantes",
    color: "#2563EB",
    background: "#EFF6FF",
    icon: Users,
    tab: "postulantes",
  },
  {
    label: "Reportes de impacto",
    color: "#8B5CF6",
    background: "#EDE9FE",
    icon: BarChart2,
    tab: "reportes",
  },
  {
    label: "Mi organización",
    color: "#F59E0B",
    background: "#FEF3C7",
    icon: Building2,
    tab: "org",
  },
];

const OPPORTUNITY_STATUS = {
  published: {
    label: "Publicada",
    color: "#10B981",
    background: "#D1FAE5",
  },
  pending: {
    label: "Pendiente",
    color: "#F59E0B",
    background: "#FEF3C7",
  },
  rejected: {
    label: "Rechazada",
    color: "#EF4444",
    background: "#FEE2E2",
  },
  draft: {
    label: "Borrador",
    color: "#64748B",
    background: "#F1F5F9",
  },
  closed: {
    label: "Cerrada",
    color: "#64748B",
    background: "#F1F5F9",
  },
  finished: {
    label: "Finalizada",
    color: "#8B5CF6",
    background: "#EDE9FE",
  },
};

const APPLICANT_STATUS = {
  reviewing: {
    label: "En revisión",
    color: "#2563EB",
    background: "#EFF6FF",
  },
  accepted: {
    label: "Aceptado",
    color: "#10B981",
    background: "#D1FAE5",
  },
  rejected: {
    label: "Rechazado",
    color: "#EF4444",
    background: "#FEE2E2",
  },
};

function getInitials(name?: string) {
  if (!name) return "OR";

  return name
    .split(" ")
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function shortenText(value: string, maxLength = 16) {
  if (value.length <= maxLength) return value;

  return `${value.slice(0, maxLength)}…`;
}

function getOrgStats({
  publishedCount,
  applicantsCount,
  acceptedCount,
  impactHours,
  completedCount,
}: {
  publishedCount: number;
  applicantsCount: number;
  acceptedCount: number;
  impactHours: number;
  completedCount: number;
}): StatCard[] {
  return [
    {
      label: "Oportunidades activas",
      value: String(publishedCount),
      icon: Briefcase,
      color: "#2563EB",
      background: "#EFF6FF",
    },
    {
      label: "Postulaciones recibidas",
      value: String(applicantsCount),
      icon: Inbox,
      color: "#10B981",
      background: "#D1FAE5",
    },
    {
      label: "Talentos seleccionados",
      value: String(acceptedCount),
      icon: Users,
      color: "#F59E0B",
      background: "#FEF3C7",
    },
    {
      label: "Horas comprometidas",
      value: `${impactHours} h`,
      icon: Clock,
      color: "#8B5CF6",
      background: "#EDE9FE",
    },
    {
      label: "Proyectos finalizados",
      value: String(completedCount),
      icon: Award,
      color: "#EC4899",
      background: "#FCE7F3",
    },
  ];
}

function DashboardLogo({
  onGoLanding,
}: {
  onGoLanding: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onGoLanding}
      className="flex items-center gap-2 rounded-xl transition-transform hover:scale-[1.02]"
      aria-label="Ir a la página principal de TALENTON"
    >
      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563EB]">
        <Zap className="h-4 w-4 text-white" fill="white" />
      </div>

      <span className="font-extrabold text-[#0F172A]">
        TALENT<span className="text-[#10B981]">ON</span>
      </span>
    </button>
  );
}

function OrganizationCard({
  name,
  status,
}: {
  name?: string;
  status?: string;
}) {
  const isApproved = status === "approved";
  const isRejected = status === "rejected";

  const statusText = isApproved
    ? "Validada"
    : isRejected
      ? "Registro rechazado"
      : "Pendiente de validación";

  const dotColor = isApproved
    ? "bg-[#10B981]"
    : isRejected
      ? "bg-[#EF4444]"
      : "bg-[#F59E0B]";

  return (
    <div className="mx-4 my-4 rounded-2xl bg-emerald-100 p-4">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#10B981] to-[#059669] text-xs font-bold text-white">
          {getInitials(name)}
        </div>

        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-[#0F172A]">
            {name || "Organización"}
          </p>

          <div className="flex items-center gap-1">
            <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />

            <span className="text-xs text-slate-500">{statusText}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function Sidebar({
  activeTab,
  sidebarOpen,
  orgName,
  orgStatus,
  onNavigate,
  onGoLanding,
}: {
  activeTab: OrgDashboardTab;
  sidebarOpen: boolean;
  orgName?: string;
  orgStatus?: string;
  onNavigate: (tab: OrgDashboardTab) => void;
  onGoLanding: () => void;
}) {
  return (
    <aside
      className={`fixed left-0 top-0 z-40 flex h-screen w-64 flex-col border-r border-slate-100 bg-white transition-transform duration-300 lg:sticky ${
        sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      }`}
    >
      <div className="border-b border-slate-100 p-6">
        <DashboardLogo onGoLanding={onGoLanding} />
      </div>

      <OrganizationCard name={orgName} status={orgStatus} />

      <nav className="flex-1 space-y-1 overflow-y-auto px-4">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              type="button"
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                isActive
                  ? "bg-[#10B981] text-white shadow-md"
                  : "text-slate-500 hover:bg-slate-100 hover:text-[#0F172A]"
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </nav>

    </aside>
  );
}

function DashboardHeader({
  orgName,
  sidebarOpen,
  onToggleSidebar,
  onCreateOpportunity,
  onGoDashboardHome,
  onGoOrganization,
  onGoLanding,
  onLogout,
}: {
  orgName?: string;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  onCreateOpportunity: () => void;
  onGoDashboardHome: () => void;
  onGoOrganization: () => void;
  onGoLanding: () => void;
  onLogout: () => void | Promise<void>;
}) {
  return (
    <div className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-100 bg-white/80 px-6 py-4 backdrop-blur-md">
      <div className="flex items-center gap-3">
        <button
          type="button"
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
          onClick={onToggleSidebar}
          aria-label="Abrir menú lateral"
        >
          {sidebarOpen ? (
            <X className="h-4 w-4" />
          ) : (
            <Menu className="h-4 w-4" />
          )}
        </button>

        <div>
          <h1 className="text-lg font-extrabold text-[#0F172A]">
            Bienvenido, {orgName || "organización"}.
          </h1>

          <p className="text-sm text-slate-500">
            Gestiona tus proyectos y conecta con talento.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={onCreateOpportunity}
          className="hidden items-center gap-2 rounded-xl bg-[#10B981] px-3 py-2 text-sm font-bold text-white transition-colors hover:bg-[#059669] sm:flex"
        >
          <Plus className="h-4 w-4" />
          Nueva oportunidad
        </button>

        <NotifBell />

        <DashboardAccountMenu
          name={orgName}
          roleLabel="Organización"
          accentColor="#10B981"
          primaryLabel="Mi organización"
          primaryIcon={Building2}
          onGoDashboardHome={onGoDashboardHome}
          onGoPrimary={onGoOrganization}
          onGoLanding={onGoLanding}
          onLogout={onLogout}
        />
      </div>
    </div>
  );
}

function ValidationNotice({ status }: { status?: string }) {
  if (status === "approved") {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-100 p-3">
        <CheckCircle className="h-4 w-4 text-[#10B981]" />

        <span className="text-sm font-semibold text-[#059669]">
          Organización validada por TALENTON.
        </span>
      </div>
    );
  }

  if (status === "rejected") {
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />

        <div>
          <p className="font-bold text-red-700">
            El registro de tu organización fue rechazado
          </p>

          <p className="text-sm text-red-600">
            Comunícate con el administrador para conocer el motivo o solicitar
            una nueva revisión.
          </p>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-100 p-4"
    >
      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />

      <div>
        <p className="font-bold text-amber-900">
          Tu organización está pendiente de validación
        </p>

        <p className="text-sm text-amber-700">
          Podrás publicar oportunidades cuando el administrador apruebe tu
          organización.
        </p>
      </div>
    </motion.div>
  );
}

function StatsGrid({ stats }: { stats: StatCard[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
      {stats.map((card, index) => {
        const Icon = card.icon;

        return (
          <motion.article
            key={card.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.06, duration: 0.35 }}
            className="rounded-2xl border border-slate-100 bg-white p-4 transition-shadow hover:shadow-md"
          >
            <div
              className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl"
              style={{ backgroundColor: card.background }}
            >
              <Icon className="h-4 w-4" style={{ color: card.color }} />
            </div>

            <p className="text-xl font-extrabold text-[#0F172A]">
              {card.value}
            </p>

            <p className="text-xs leading-5 text-slate-500">{card.label}</p>
          </motion.article>
        );
      })}
    </div>
  );
}

function QuickActions({
  onNavigate,
}: {
  onNavigate: (tab: OrgDashboardTab) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {QUICK_ACTIONS.map((action) => {
        const Icon = action.icon;

        return (
          <button
            type="button"
            key={action.label}
            onClick={() => onNavigate(action.tab)}
            className="flex items-center gap-2 rounded-xl border border-slate-100 bg-white p-3 text-sm font-semibold text-[#0F172A] transition-all hover:-translate-y-0.5 hover:shadow-md"
          >
            <div
              className="flex h-8 w-8 items-center justify-center rounded-lg"
              style={{ backgroundColor: action.background }}
            >
              <Icon className="h-4 w-4" style={{ color: action.color }} />
            </div>

            {action.label}
          </button>
        );
      })}
    </div>
  );
}

function RecentApplicantsCard({
  applicants,
}: {
  applicants: Array<{
    id: string;
    name: string;
    career: string;
    talentScore: number;
    status: string;
  }>;
}) {
  const recentApplicants = applicants.slice(0, 4);

  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5 lg:col-span-2">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-bold text-[#0F172A]">
          Postulantes recientes
        </h2>

        <span className="text-sm font-bold text-[#10B981]">
          {applicants.length} total
        </span>
      </div>

      <div className="space-y-2">
        {recentApplicants.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-400">
            Aún no hay postulantes registrados.
          </p>
        ) : (
          recentApplicants.map((applicant) => {
            const status =
              APPLICANT_STATUS[
                applicant.status as keyof typeof APPLICANT_STATUS
              ] || APPLICANT_STATUS.reviewing;

            return (
              <article
                key={applicant.id}
                className="flex items-center gap-3 rounded-xl p-3 transition-colors hover:bg-[#F8FAFC]"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563EB] to-[#7C3AED] text-xs font-bold text-white">
                  {getInitials(applicant.name)}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#0F172A]">
                    {applicant.name}
                  </p>

                  <p className="text-xs text-slate-500">
                    {applicant.career} · Score: {applicant.talentScore}
                  </p>
                </div>

                <span
                  className="shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold"
                  style={{
                    backgroundColor: status.background,
                    color: status.color,
                  }}
                >
                  {status.label}
                </span>
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}

function MyOpportunitiesCard({
  opportunities,
}: {
  opportunities: Array<{
    id: string;
    title: string;
    type: string;
    status: string;
  }>;
}) {
  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5">
      <h2 className="mb-4 text-base font-bold text-[#0F172A]">
        Mis oportunidades
      </h2>

      {opportunities.length === 0 ? (
        <div className="py-6 text-center">
          <Briefcase className="mx-auto mb-2 h-8 w-8 text-slate-300" />

          <p className="text-sm text-slate-400">
            Aún no has publicado oportunidades.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {opportunities.slice(0, 3).map((opportunity) => {
            const status =
              OPPORTUNITY_STATUS[
                opportunity.status as keyof typeof OPPORTUNITY_STATUS
              ] || OPPORTUNITY_STATUS.draft;

            return (
              <article
                key={opportunity.id}
                className="rounded-xl bg-[#F8FAFC] p-3"
              >
                <span
                  className="mb-1 inline-block rounded-full px-2 py-0.5 text-xs font-semibold"
                  style={{
                    backgroundColor: status.background,
                    color: status.color,
                  }}
                >
                  {status.label}
                </span>

                <p className="text-sm font-semibold leading-5 text-[#0F172A]">
                  {opportunity.title}
                </p>

                <p className="text-xs text-slate-500">{opportunity.type}</p>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

function EmptyChart({
  title,
  message,
}: {
  title: string;
  message: string;
}) {
  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5">
      <h2 className="mb-4 text-base font-bold text-[#0F172A]">{title}</h2>

      <div className="flex h-[130px] items-center justify-center rounded-xl bg-slate-50 px-4 text-center text-sm text-slate-400">
        {message}
      </div>
    </section>
  );
}

function ImpactHoursChart({
  data,
}: {
  data: Array<{ name: string; hours: number }>;
}) {
  if (data.length === 0) {
    return (
      <EmptyChart
        title="Horas comprometidas por oportunidad"
        message="Aún no hay talentos aceptados en tus oportunidades."
      />
    );
  }

  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5">
      <div className="mb-4 flex items-center gap-2">
        <TrendingUp className="h-4 w-4 text-[#10B981]" />

        <h2 className="text-base font-bold text-[#0F172A]">
          Horas comprometidas por oportunidad
        </h2>
      </div>

      <ResponsiveContainer width="100%" height={160}>
        <AreaChart data={data}>
          <defs>
            <linearGradient
              id="orgImpactGradient"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop offset="5%" stopColor="#10B981" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
            </linearGradient>
          </defs>

          <XAxis
            dataKey="name"
            tick={{ fontSize: 10, fill: "#94A3B8" }}
            axisLine={false}
            tickLine={false}
          />

          <YAxis hide />

          <Tooltip
            contentStyle={{
              background: "#FFFFFF",
              border: "none",
              borderRadius: 8,
              fontSize: 12,
            }}
          />

          <Area
            type="monotone"
            dataKey="hours"
            name="Horas"
            stroke="#10B981"
            strokeWidth={2}
            fill="url(#orgImpactGradient)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </section>
  );
}

function ParticipantsByAreaChart({
  data,
}: {
  data: Array<{ area: string; participantes: number }>;
}) {
  if (data.length === 0) {
    return (
      <EmptyChart
        title="Postulantes por área"
        message="Aún no hay postulaciones en tus oportunidades."
      />
    );
  }

  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5">
      <div className="mb-4 flex items-center gap-2">
        <BarChart2 className="h-4 w-4 text-[#2563EB]" />

        <h2 className="text-base font-bold text-[#0F172A]">
          Postulantes por área
        </h2>
      </div>

      <ResponsiveContainer width="100%" height={160}>
        <BarChart data={data} barCategoryGap="30%">
          <XAxis
            dataKey="area"
            tick={{ fontSize: 10, fill: "#94A3B8" }}
            axisLine={false}
            tickLine={false}
          />

          <YAxis hide />

          <Tooltip
            contentStyle={{
              background: "#FFFFFF",
              border: "none",
              borderRadius: 8,
              fontSize: 12,
            }}
          />

          <Bar
            dataKey="participantes"
            name="Postulantes"
            fill="#2563EB"
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </section>
  );
}

function HomeTab({
  onNavigate,
}: {
  onNavigate: (tab: OrgDashboardTab) => void;
}) {
  const { opportunities, applicants, user } = useApp();

  const organizationName = user?.name || "";

  const myOpportunities = useMemo(
    () =>
      opportunities.filter(
        (opportunity) => opportunity.org === organizationName
      ),
    [opportunities, organizationName]
  );

  const myOpportunityIds = useMemo(
    () => new Set(myOpportunities.map((opportunity) => opportunity.id)),
    [myOpportunities]
  );

  const myApplicants = useMemo(
    () =>
      applicants.filter((applicant) =>
        myOpportunityIds.has(applicant.opportunityId)
      ),
    [applicants, myOpportunityIds]
  );

  const hoursByOpportunity = useMemo(
    () =>
      new Map(
        myOpportunities.map((opportunity) => [
          opportunity.id,
          opportunity.hours,
        ])
      ),
    [myOpportunities]
  );

  const acceptedApplicants = useMemo(
    () =>
      myApplicants.filter((applicant) => applicant.status === "accepted"),
    [myApplicants]
  );

  const impactHours = useMemo(
    () =>
      acceptedApplicants.reduce(
        (total, applicant) =>
          total + (hoursByOpportunity.get(applicant.opportunityId) || 0),
        0
      ),
    [acceptedApplicants, hoursByOpportunity]
  );

  const impactChartData = useMemo(
    () =>
      myOpportunities
        .map((opportunity) => {
          const selected = acceptedApplicants.filter(
            (applicant) => applicant.opportunityId === opportunity.id
          ).length;

          return {
            name: shortenText(opportunity.title),
            hours: selected * opportunity.hours,
          };
        })
        .filter((item) => item.hours > 0),
    [acceptedApplicants, myOpportunities]
  );

  const participantsByArea = useMemo(() => {
    const totalByArea = new Map<string, number>();

    myApplicants.forEach((applicant) => {
      const opportunity = myOpportunities.find(
        (item) => item.id === applicant.opportunityId
      );

      if (!opportunity) return;

      totalByArea.set(
        opportunity.area,
        (totalByArea.get(opportunity.area) || 0) + 1
      );
    });

    return Array.from(totalByArea.entries())
      .map(([area, participantes]) => ({
        area,
        participantes,
      }))
      .sort((first, second) => second.participantes - first.participantes);
  }, [myApplicants, myOpportunities]);

  const stats = getOrgStats({
    publishedCount: myOpportunities.filter(
      (opportunity) => opportunity.status === "published"
    ).length,
    applicantsCount: myApplicants.length,
    acceptedCount: acceptedApplicants.length,
    impactHours,
    completedCount: myOpportunities.filter(
      (opportunity) => opportunity.status === "finished"
    ).length,
  });

  return (
    <div className="space-y-5">
      <ValidationNotice status={user?.orgStatus} />

      <StatsGrid stats={stats} />

      <QuickActions onNavigate={onNavigate} />

      <div className="grid gap-5 lg:grid-cols-3">
        <RecentApplicantsCard applicants={myApplicants} />
        <MyOpportunitiesCard opportunities={myOpportunities} />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <ImpactHoursChart data={impactChartData} />
        <ParticipantsByAreaChart data={participantsByArea} />
      </div>
    </div>
  );
}

function EmptyFeature() {
  return (
    <div className="rounded-3xl border border-slate-100 bg-white p-8 text-center">
      <div className="mb-3 text-4xl">🚧</div>

      <h3 className="text-lg font-bold text-[#0F172A]">
        Sección en construcción
      </h3>

      <p className="text-slate-500">
        Esta funcionalidad estará disponible próximamente.
      </p>
    </div>
  );
}

export function OrgDashboard() {
  const { user, logout, navigate } = useApp();

  const [activeTab, setActiveTab] = useState<OrgDashboardTab>("inicio");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const goToTab = (tab: OrgDashboardTab) => {
    setActiveTab(tab);
    setSidebarOpen(false);
  };

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      {sidebarOpen && (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-label="Cerrar menú lateral"
        />
      )}

      <Sidebar
        activeTab={activeTab}
        sidebarOpen={sidebarOpen}
        orgName={user?.name}
        orgStatus={user?.orgStatus}
        onNavigate={goToTab}
        onGoLanding={() => {
          setSidebarOpen(false);
          navigate("landing");
        }}
      />

      <main className="min-w-0 flex-1 overflow-y-auto">
        <DashboardHeader
          orgName={user?.name}
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen((open) => !open)}
          onCreateOpportunity={() => goToTab("publicar")}
          onGoDashboardHome={() => goToTab("inicio")}
          onGoOrganization={() => goToTab("org")}
          onGoLanding={() => navigate("landing")}
          onLogout={() => logout()}
        />

        <div className="p-6">
          {activeTab === "inicio" && <HomeTab onNavigate={goToTab} />}
          {activeTab === "org" && <OrgProfile />}
          {activeTab === "publicar" && <PublishOpportunity />}
          {activeTab === "mis-oportunidades" && <OrgOpportunities />}
          {activeTab === "postulantes" && <OrgApplicants />}
          {activeTab === "participantes" && <OrgParticipants />}
          {activeTab === "reportes" && <OrgImpactReports />} 
          {activeTab === "config" && <OrgSettings />}
        </div>
      </main>
    </div>
  );
}

