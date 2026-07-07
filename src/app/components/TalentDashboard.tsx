import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import {
  Activity,
  Award,
  BookOpen,
  CheckCircle,
  ChevronRight,
  Clock,
  FileText,
  Home,
  MapPin,
  Menu,
  Search,
  Settings,
  Star,
  TrendingUp,
  Trophy,
  User,
  Wifi,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useApp, type Opportunity } from "../context/AppContext";
import { supabase } from "../lib/supabase";
import { NotifBell } from "./NotifBell";
import { StudentApplications } from "./StudentApplications";
import { TalentProfile } from "./TalentProfile";
import { StudentSettings } from "./StudentSettings";
import { StudentCertificates } from "./StudentCertificates";
import { StudentOpportunities } from "./StudentOpportunities";
import { StudentAchievements } from "./StudentAchievements";
import { DashboardAccountMenu } from "./DashboardAccountMenu";

type DashboardTab =
  | "inicio"
  | "perfil"
  | "oportunidades"
  | "postulaciones"
  | "certs"
  | "logros"
  | "impacto"
  | "config";

type ApplicationStatus =
  | "reviewing"
  | "accepted"
  | "rejected"
  | "finished";

interface NavItem {
  icon: LucideIcon;
  label: string;
  id: DashboardTab;
}

interface DashboardStat {
  label: string;
  value: string;
  icon: LucideIcon;
  color: string;
  background: string;
}

interface ProgressItem {
  label: string;
  value: number;
  color: string;
}

interface StudentProfileData {
  fullName: string;
  career: string;
  university: string;
  bio: string;
  location: string;
  portfolioUrl: string;
  linkedinUrl: string;
  skills: string[];
  cvPath: string;
}

interface StudentApplicationData {
  id: string;
  opportunityId: string;
  status: ApplicationStatus;
  talentScore: number;
  impactScore: number;
  createdAt: string;
}

const EMPTY_PROFILE: StudentProfileData = {
  fullName: "",
  career: "",
  university: "",
  bio: "",
  location: "",
  portfolioUrl: "",
  linkedinUrl: "",
  skills: [],
  cvPath: "",
};

const NAV_ITEMS: NavItem[] = [
  { icon: Home, label: "Inicio", id: "inicio" },
  { icon: User, label: "Mi perfil", id: "perfil" },
  { icon: Search, label: "Oportunidades", id: "oportunidades" },
  { icon: FileText, label: "Mis postulaciones", id: "postulaciones" },
  { icon: Award, label: "Certificaciones", id: "certs" },
  { icon: Trophy, label: "Mis logros", id: "logros" },
  { icon: TrendingUp, label: "Mi impacto", id: "impacto" },
  { icon: Settings, label: "Configuración", id: "config" },
];

function isDashboardTab(value: string | null): value is DashboardTab {
  return NAV_ITEMS.some((item) => item.id === value);
}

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

function getInitials(name?: string) {
  if (!name) return "TA";

  return name
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function getFirstName(name?: string) {
  return name?.trim().split(" ")[0] || "talento";
}

function getAverage(values: number[]) {
  if (values.length === 0) return 0;

  return Math.round(
    values.reduce((total, value) => total + value, 0) / values.length
  );
}

function getProfileCompletion(profile: StudentProfileData) {
  const fields = [
    profile.fullName,
    profile.career,
    profile.university,
    profile.bio,
    profile.location,
    profile.skills.length > 0 ? "skills" : "",
    profile.portfolioUrl || profile.linkedinUrl,
    profile.cvPath,
  ];

  const completed = fields.filter(Boolean).length;

  return Math.round((completed / fields.length) * 100);
}

function getSkillProgress(skills: string[]) {
  return Math.min(skills.length * 20, 100);
}

function formatMonth(date: Date) {
  const month = new Intl.DateTimeFormat("es-PE", {
    month: "short",
  }).format(date);

  return month.charAt(0).toUpperCase() + month.slice(1).replace(".", "");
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

function useStudentDashboardData(userId?: string) {
  const [profile, setProfile] = useState<StudentProfileData>(EMPTY_PROFILE);
  const [applicationData, setApplicationData] = useState<
    StudentApplicationData[]
  >([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadData = async () => {
      if (!userId) {
        if (active) {
          setProfile(EMPTY_PROFILE);
          setApplicationData([]);
          setLoading(false);
        }

        return;
      }

      setLoading(true);

      const [profileResponse, applicationsResponse] = await Promise.all([
        supabase
          .from("profiles")
          .select(
            "full_name, career, university, bio, location, portfolio_url, linkedin_url, skills, cv_path"
          )
          .eq("id", userId)
          .maybeSingle(),

        supabase
          .from("applications")
          .select(
            "id, opportunity_id, status, talent_score, impact_score, created_at"
          )
          .eq("student_id", userId)
          .order("created_at", { ascending: false }),
      ]);

      if (!active) return;

      if (profileResponse.error) {
        console.error("Error cargando perfil del estudiante:", profileResponse.error);
      }

      if (applicationsResponse.error) {
        console.error(
          "Error cargando datos de postulaciones:",
          applicationsResponse.error
        );
      }

      const profileRow = profileResponse.data as Record<string, unknown> | null;

      if (profileRow) {
        setProfile({
          fullName: String(profileRow.full_name || ""),
          career: String(profileRow.career || ""),
          university: String(profileRow.university || ""),
          bio: String(profileRow.bio || ""),
          location: String(profileRow.location || ""),
          portfolioUrl: String(profileRow.portfolio_url || ""),
          linkedinUrl: String(profileRow.linkedin_url || ""),
          skills: Array.isArray(profileRow.skills)
            ? profileRow.skills.map(String)
            : [],
          cvPath: String(profileRow.cv_path || ""),
        });
      }

      const formattedApplications: StudentApplicationData[] = (
        applicationsResponse.data || []
      ).map((item) => {
        const row = item as Record<string, unknown>;

        return {
          id: String(row.id || ""),
          opportunityId: String(row.opportunity_id || ""),
          status: getApplicationStatus(row.status),
          talentScore: Number(row.talent_score || 0),
          impactScore: Number(row.impact_score || 0),
          createdAt: String(row.created_at || ""),
        };
      });

      setApplicationData(formattedApplications);
      setLoading(false);
    };

    void loadData();

    return () => {
      active = false;
    };
  }, [userId]);

  return {
    profile,
    applicationData,
    loading,
  };
}

function getStudentStats({
  talentScore,
  impactScore,
  activeProjects,
  applicationCount,
  committedHours,
}: {
  talentScore: number;
  impactScore: number;
  activeProjects: number;
  applicationCount: number;
  committedHours: number;
}): DashboardStat[] {
  return [
    {
      label: "Talent Score promedio",
      value: `${talentScore}/100`,
      icon: Star,
      color: "#F59E0B",
      background: "#FEF3C7",
    },
    {
      label: "Impact Score promedio",
      value: `${impactScore}/100`,
      icon: TrendingUp,
      color: "#10B981",
      background: "#D1FAE5",
    },
    {
      label: "Proyectos activos",
      value: String(activeProjects),
      icon: BookOpen,
      color: "#8B5CF6",
      background: "#EDE9FE",
    },
    {
      label: "Postulaciones",
      value: String(applicationCount),
      icon: FileText,
      color: "#EC4899",
      background: "#FCE7F3",
    },
    {
      label: "Horas comprometidas",
      value: `${committedHours} h`,
      icon: Clock,
      color: "#06B6D4",
      background: "#CFFAFE",
    },
  ];
}

function DashboardLogo({ onGoLanding }: { onGoLanding: () => void }) {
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

function StudentCard({ name }: { name?: string }) {
  return (
    <div className="mx-4 my-4 rounded-2xl bg-blue-50 p-4">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563EB] to-[#7C3AED] text-sm font-bold text-white">
          {getInitials(name)}
        </div>

        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-[#0F172A]">
            {name || "Talento"}
          </p>

          <p className="text-xs text-slate-500">Talento activo</p>
        </div>
      </div>
    </div>
  );
}

function Sidebar({
  activeNav,
  sidebarOpen,
  studentName,
  onNavigate,
  onGoLanding,
}: {
  activeNav: DashboardTab;
  sidebarOpen: boolean;
  studentName?: string;
  onNavigate: (id: DashboardTab) => void;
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

      <StudentCard name={studentName} />

      <nav className="flex-1 space-y-1 overflow-y-auto px-4">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeNav === item.id;

          return (
            <button
              type="button"
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                isActive
                  ? "bg-[#2563EB] text-white shadow-md"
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
  studentName,
  sidebarOpen,
  onToggleSidebar,
  onGoDashboardHome,
  onGoProfile,
  onGoLanding,
  onLogout,
}: {
  studentName?: string;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  onGoDashboardHome: () => void;
  onGoProfile: () => void;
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
          aria-label="Abrir menú"
        >
          {sidebarOpen ? (
            <X className="h-4 w-4" />
          ) : (
            <Menu className="h-4 w-4" />
          )}
        </button>

        <div>
          <h1 className="text-lg font-extrabold text-[#0F172A]">
            Hola, {getFirstName(studentName)}. 👋
          </h1>

          <p className="text-sm text-slate-500">
            Sigue construyendo experiencia real.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <NotifBell />

        <DashboardAccountMenu
          name={studentName}
          roleLabel="Talento"
          accentColor="#2563EB"
          primaryLabel="Mi perfil"
          primaryIcon={User}
          onGoDashboardHome={onGoDashboardHome}
          onGoPrimary={onGoProfile}
          onGoLanding={onGoLanding}
          onLogout={onLogout}
        />
      </div>
    </div>
  );
}

function StatsGrid({ stats }: { stats: DashboardStat[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
      {stats.map((card, index) => {
        const Icon = card.icon;

        return (
          <motion.article
            key={card.label}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05, duration: 0.35 }}
            className="rounded-2xl border border-slate-100 bg-white p-3 transition-shadow hover:shadow-md"
          >
            <div
              className="mb-2 flex h-8 w-8 items-center justify-center rounded-xl"
              style={{ backgroundColor: card.background }}
            >
              <Icon className="h-4 w-4" style={{ color: card.color }} />
            </div>

            <p className="text-lg font-extrabold text-[#0F172A]">
              {card.value}
            </p>

            <p className="text-[0.6875rem] leading-snug text-slate-500">
              {card.label}
            </p>
          </motion.article>
        );
      })}
    </div>
  );
}

function RecommendedOpportunities({
  onShowAll,
}: {
  onShowAll: () => void;
}) {
  const { opportunities, navigate, hasApplied } = useApp();

  const published = useMemo(
    () =>
      opportunities
        .filter((opportunity) => opportunity.status === "published")
        .slice(0, 3),
    [opportunities]
  );

  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5 lg:col-span-2">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-bold text-[#0F172A]">
          Oportunidades recomendadas
        </h2>

        <button
          type="button"
          onClick={onShowAll}
          className="text-xs text-[#2563EB] hover:underline"
        >
          Ver todas
        </button>
      </div>

      {published.length === 0 ? (
        <div className="flex min-h-[170px] items-center justify-center text-center">
          <p className="max-w-xs text-sm leading-6 text-slate-400">
            Aún no hay oportunidades publicadas para recomendarte.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {published.map((opportunity, index) => (
            <OpportunityRow
              key={opportunity.id}
              opportunity={opportunity}
              index={index}
              hasApplied={hasApplied(opportunity.id)}
              onOpen={() => navigate(`opportunity:${opportunity.id}`)}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function OpportunityRow({
  opportunity,
  index,
  hasApplied,
  onOpen,
}: {
  opportunity: Opportunity;
  index: number;
  hasApplied: boolean;
  onOpen: () => void;
}) {
  return (
    <motion.article
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.08, duration: 0.35 }}
      onClick={onOpen}
      className="group flex cursor-pointer items-center gap-3 rounded-xl p-3 transition-colors hover:bg-[#F8FAFC]"
    >
      <div
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
        style={{ backgroundColor: opportunity.bgColor }}
      >
        <Wifi className="h-4 w-4" style={{ color: opportunity.color }} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-[#0F172A]">
          {opportunity.title}
        </p>

        <div className="mt-1 flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-500">{opportunity.org}</span>

          <span
            className="rounded-full px-1.5 py-0.5 text-xs"
            style={{
              backgroundColor: opportunity.bgColor,
              color: opportunity.color,
            }}
          >
            {opportunity.type}
          </span>

          <div className="flex items-center gap-1 text-xs text-slate-400">
            <MapPin className="h-3 w-3" />
            {opportunity.modality}
          </div>
        </div>
      </div>

      {hasApplied ? (
        <CheckCircle className="h-4 w-4 shrink-0 text-[#10B981]" />
      ) : (
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onOpen();
          }}
          className="shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100"
          style={{ backgroundColor: opportunity.color }}
        >
          Ver
        </button>
      )}

      <ChevronRight className="h-4 w-4 text-slate-400 opacity-0 transition-opacity group-hover:opacity-100" />
    </motion.article>
  );
}

function ProgressPanel({ items }: { items: ProgressItem[] }) {
  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5">
      <h2 className="mb-4 text-base font-bold text-[#0F172A]">
        Mi progreso
      </h2>

      <div className="space-y-3">
        {items.map((item, index) => (
          <div key={item.label}>
            <div className="mb-1 flex justify-between gap-3">
              <span className="text-sm text-slate-600">{item.label}</span>

              <span
                className="text-sm font-bold"
                style={{ color: item.color }}
              >
                {item.value}%
              </span>
            </div>

            <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${item.value}%` }}
                transition={{
                  delay: index * 0.08 + 0.3,
                  duration: 0.8,
                }}
                className="h-full rounded-full"
                style={{ backgroundColor: item.color }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function ActivityChartCard({
  data,
  hasHours,
}: {
  data: Array<{ mes: string; horas: number }>;
  hasHours: boolean;
}) {
  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5">
      <h2 className="mb-1 text-base font-bold text-[#0F172A]">
        Horas comprometidas por mes
      </h2>

      <p className="mb-4 text-xs text-slate-400">
        Se calculan con oportunidades aceptadas o finalizadas.
      </p>

      {hasHours ? (
        <ResponsiveContainer width="100%" height={120}>
          <AreaChart data={data}>
            <defs>
              <linearGradient
                id="talentActivityGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="5%" stopColor="#2563EB" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
              </linearGradient>
            </defs>

            <XAxis
              dataKey="mes"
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
              dataKey="horas"
              name="Horas"
              stroke="#2563EB"
              strokeWidth={2}
              fill="url(#talentActivityGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      ) : (
        <div className="flex h-[120px] items-center justify-center rounded-xl bg-slate-50 px-4 text-center text-sm text-slate-400">
          Aún no tienes horas comprometidas en proyectos.
        </div>
      )}
    </section>
  );
}

function RecentActivityCard({
  activities,
}: {
  activities: Array<{ id: string; text: string; date: string }>;
}) {
  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5">
      <div className="mb-4 flex items-center gap-2">
        <Activity className="h-4 w-4 text-[#2563EB]" />

        <h2 className="text-base font-bold text-[#0F172A]">
          Actividad reciente
        </h2>
      </div>

      {activities.length === 0 ? (
        <div className="flex min-h-[120px] items-center justify-center text-center">
          <p className="max-w-xs text-sm leading-6 text-slate-400">
            Todavía no registras actividad. Explora oportunidades para empezar.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {activities.map((activity) => (
            <div key={activity.id} className="flex items-start gap-3">
              <div className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2563EB]" />

              <div>
                <p className="text-sm leading-6 text-slate-600">
                  {activity.text}
                </p>

                <p className="text-xs text-slate-400">{activity.date}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function CertificationsPreview({
  finishedCount,
}: {
  finishedCount: number;
}) {
  return (
    <StudentCertificates
      mode="preview"
      finishedCount={finishedCount}
    />
  );
}

function getActivityText(
  status: ApplicationStatus,
  title: string
) {
  if (status === "accepted") {
    return `Fuiste aceptado en ${title}.`;
  }

  if (status === "rejected") {
    return `Tu postulación a ${title} fue rechazada.`;
  }

  if (status === "finished") {
    return `Finalizaste tu participación en ${title}.`;
  }

  return `Postulaste a ${title}.`;
}

function HomeTab({
  profile,
  applicationData,
  loading,
  onShowAllOpportunities,
}: {
  profile: StudentProfileData;
  applicationData: StudentApplicationData[];
  loading: boolean;
  onShowAllOpportunities: () => void;
}) {
  const { applications, opportunities } = useApp();

  const opportunityById = useMemo(
    () => new Map(opportunities.map((item) => [item.id, item])),
    [opportunities]
  );

  const applicationById = useMemo(
    () => new Map(applications.map((item) => [item.id, item])),
    [applications]
  );

  const activeApplications = useMemo(
    () =>
      applicationData.filter(
        (application) => application.status === "accepted"
      ),
    [applicationData]
  );

  const finishedApplications = useMemo(
    () =>
      applicationData.filter(
        (application) => application.status === "finished"
      ),
    [applicationData]
  );

  const committedHours = useMemo(
    () =>
      [...activeApplications, ...finishedApplications].reduce(
        (total, application) =>
          total + Number(opportunityById.get(application.opportunityId)?.hours || 0),
        0
      ),
    [activeApplications, finishedApplications, opportunityById]
  );

  const averageTalentScore = useMemo(
    () => getAverage(applicationData.map((item) => item.talentScore)),
    [applicationData]
  );

  const averageImpactScore = useMemo(
    () => getAverage(applicationData.map((item) => item.impactScore)),
    [applicationData]
  );

  const profileCompletion = getProfileCompletion(profile);

  const progressItems: ProgressItem[] = [
    {
      label: "Perfil profesional",
      value: profileCompletion,
      color: "#2563EB",
    },
    {
      label: "Habilidades registradas",
      value: getSkillProgress(profile.skills),
      color: "#10B981",
    },
    {
      label: "Participación en proyectos",
      value:
        applicationData.length > 0
          ? Math.round(
              ((activeApplications.length + finishedApplications.length) /
                applicationData.length) *
                100
            )
          : 0,
      color: "#F59E0B",
    },
    {
      label: "Experiencia finalizada",
      value:
        applicationData.length > 0
          ? Math.round(
              (finishedApplications.length / applicationData.length) * 100
            )
          : 0,
      color: "#8B5CF6",
    },
    {
      label: "Impact Score promedio",
      value: averageImpactScore,
      color: "#EC4899",
    },
  ];

  const stats = getStudentStats({
    talentScore: averageTalentScore,
    impactScore: averageImpactScore,
    activeProjects: activeApplications.length,
    applicationCount: applicationData.length,
    committedHours,
  });

  const activityData = useMemo(() => {
    const months = Array.from({ length: 6 }, (_, index) => {
      const date = new Date();
      date.setMonth(date.getMonth() - (5 - index));

      return {
        key: `${date.getFullYear()}-${date.getMonth()}`,
        mes: formatMonth(date),
        horas: 0,
      };
    });

    [...activeApplications, ...finishedApplications].forEach(
      (application) => {
        const createdAt = new Date(application.createdAt);

        if (Number.isNaN(createdAt.getTime())) return;

        const monthKey = `${createdAt.getFullYear()}-${createdAt.getMonth()}`;

        const targetMonth = months.find((month) => month.key === monthKey);

        if (targetMonth) {
          targetMonth.horas += Number(
            opportunityById.get(application.opportunityId)?.hours || 0
          );
        }
      }
    );

    return months.map(({ mes, horas }) => ({ mes, horas }));
  }, [activeApplications, finishedApplications, opportunityById]);

  const recentActivities = useMemo(
    () =>
      applicationData.slice(0, 4).map((application) => {
        const applicationInfo = applicationById.get(application.id);
        const opportunity =
          opportunityById.get(application.opportunityId);

        const title =
          applicationInfo?.opportunityTitle ||
          opportunity?.title ||
          "una oportunidad";

        return {
          id: application.id,
          text: getActivityText(application.status, title),
          date: formatDate(application.createdAt),
        };
      }),
    [applicationById, applicationData, opportunityById]
  );

  if (loading) {
    return (
      <div className="flex min-h-[420px] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-2 border-[#2563EB] border-t-transparent" />
          <p className="text-sm text-slate-500">
            Cargando tu información...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <StatsGrid stats={stats} />

      <div className="grid gap-5 lg:grid-cols-3">
        <RecommendedOpportunities onShowAll={onShowAllOpportunities} />
        <ProgressPanel items={progressItems} />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <ActivityChartCard
          data={activityData}
          hasHours={committedHours > 0}
        />

        <RecentActivityCard activities={recentActivities} />
      </div>

      <CertificationsPreview
        finishedCount={finishedApplications.length}
      />
    </div>
  );
}

function CertificationsTab({
  finishedCount,
}: {
  finishedCount: number;
}) {
  return (
    <StudentCertificates
      mode="full"
      finishedCount={finishedCount}
    />
  );
}

function ImpactTab({
  applicationData,
}: {
  applicationData: StudentApplicationData[];
}) {
  const { opportunities, applications } = useApp();

  const opportunityById = useMemo(
    () => new Map(opportunities.map((item) => [item.id, item])),
    [opportunities]
  );

  const applicationById = useMemo(
    () => new Map(applications.map((item) => [item.id, item])),
    [applications]
  );

  const activeCount = applicationData.filter(
    (application) => application.status === "accepted"
  ).length;

  const finishedApplications = applicationData.filter(
    (application) => application.status === "finished"
  );

  const committedHours = applicationData
    .filter(
      (application) =>
        application.status === "accepted" ||
        application.status === "finished"
    )
    .reduce(
      (total, application) =>
        total + Number(opportunityById.get(application.opportunityId)?.hours || 0),
      0
    );

  const hoursByArea = useMemo(() => {
    const values = new Map<string, number>();

    applicationData
      .filter(
        (application) =>
          application.status === "accepted" ||
          application.status === "finished"
      )
      .forEach((application) => {
        const opportunity = opportunityById.get(application.opportunityId);

        if (!opportunity) return;

        values.set(
          opportunity.area,
          (values.get(opportunity.area) || 0) + Number(opportunity.hours || 0)
        );
      });

    return Array.from(values.entries())
      .map(([area, hours]) => ({ area, hours }))
      .sort((first, second) => second.hours - first.hours);
  }, [applicationData, opportunityById]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <section>
        <h1 className="text-xl font-extrabold text-[#0F172A]">
          Mi impacto
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Resumen real de tus experiencias dentro de TALENTON.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <ImpactMetric
          label="Postulaciones enviadas"
          value={applicationData.length}
          icon={FileText}
          color="#2563EB"
          background="#EFF6FF"
        />

        <ImpactMetric
          label="Proyectos activos"
          value={activeCount}
          icon={BookOpen}
          color="#10B981"
          background="#D1FAE5"
        />

        <ImpactMetric
          label="Participaciones finalizadas"
          value={finishedApplications.length}
          icon={CheckCircle}
          color="#8B5CF6"
          background="#EDE9FE"
        />

        <ImpactMetric
          label="Horas comprometidas"
          value={`${committedHours} h`}
          icon={Clock}
          color="#F59E0B"
          background="#FEF3C7"
        />
      </section>

      <section className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
        <h2 className="mb-5 text-base font-bold text-[#0F172A]">
          Impacto por área
        </h2>

        {hoursByArea.length === 0 ? (
          <div className="rounded-2xl bg-slate-50 p-8 text-center text-sm text-slate-400">
            Aún no tienes horas comprometidas en proyectos.
          </div>
        ) : (
          <div className="space-y-4">
            {hoursByArea.map((item) => {
              const maxHours = Math.max(
                ...hoursByArea.map((area) => area.hours),
                1
              );

              const percentage = Math.round(
                (item.hours / maxHours) * 100
              );

              return (
                <div key={item.area}>
                  <div className="mb-1.5 flex justify-between gap-3">
                    <span className="text-sm font-semibold text-[#0F172A]">
                      {item.area}
                    </span>

                    <span className="text-sm font-bold text-[#2563EB]">
                      {item.hours} h
                    </span>
                  </div>

                  <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[#2563EB]"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-base font-bold text-[#0F172A]">
          Participaciones finalizadas
        </h2>

        {finishedApplications.length === 0 ? (
          <p className="text-sm text-slate-400">
            Todavía no has finalizado participaciones.
          </p>
        ) : (
          <div className="space-y-3">
            {finishedApplications.map((application) => {
              const contextApplication = applicationById.get(application.id);
              const opportunity = opportunityById.get(
                application.opportunityId
              );

              return (
                <article
                  key={application.id}
                  className="rounded-xl bg-[#F8FAFC] p-4"
                >
                  <p className="font-semibold text-[#0F172A]">
                    {contextApplication?.opportunityTitle ||
                      opportunity?.title ||
                      "Oportunidad finalizada"}
                  </p>

                  <p className="mt-1 text-sm text-slate-500">
                    {opportunity?.org || contextApplication?.orgName || "Organización"} ·{" "}
                    {opportunity?.hours || 0} horas
                  </p>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

function ImpactMetric({
  label,
  value,
  icon: Icon,
  color,
  background,
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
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

export function TalentDashboard() {
  const { user, logout, navigate } = useApp();

  const [activeNav, setActiveNav] = useState<DashboardTab>(() => {
    if (typeof window === "undefined") return "inicio";

    const savedTab = window.sessionStorage.getItem("talenton_student_tab");

    return isDashboardTab(savedTab) ? savedTab : "inicio";
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    window.sessionStorage.setItem("talenton_student_tab", activeNav);
  }, [activeNav]);

  const { profile, applicationData, loading } = useStudentDashboardData(
    user?.id
  );

  const studentProfile = useMemo(
    () => ({
      ...profile,
      fullName: profile.fullName || user?.name || "",
      career: profile.career || user?.career || "",
      university: profile.university || user?.university || "",
    }),
    [profile, user]
  );

  const handleNav = (id: DashboardTab) => {
    setActiveNav(id);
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
        activeNav={activeNav}
        sidebarOpen={sidebarOpen}
        studentName={studentProfile.fullName}
        onNavigate={handleNav}
        onGoLanding={() => navigate("landing")}
      />

      <main className="min-w-0 flex-1 overflow-y-auto">
        <DashboardHeader
          studentName={studentProfile.fullName}
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen((open) => !open)}
          onGoDashboardHome={() => handleNav("inicio")}
          onGoProfile={() => handleNav("perfil")}
          onGoLanding={() => navigate("landing")}
          onLogout={() => void logout()}
        />

        <div className="p-6">
          {activeNav === "inicio" && (
            <HomeTab
              profile={studentProfile}
              applicationData={applicationData}
              loading={loading}
              onShowAllOpportunities={() => handleNav("oportunidades")}
            />
          )}

          {activeNav === "perfil" && <TalentProfile />}

          {activeNav === "oportunidades" && (
            <StudentOpportunities
              onOpenOpportunity={(opportunityId) =>
                navigate(`opportunity:${opportunityId}`)
              }
            />
          )}

          {activeNav === "postulaciones" && <StudentApplications />}

          {activeNav === "certs" && (
            <CertificationsTab
              finishedCount={
                applicationData.filter(
                  (application) => application.status === "finished"
                ).length
              }
            />
          )}

          {activeNav === "logros" && <StudentAchievements />}

          {activeNav === "impacto" && (
            <ImpactTab applicationData={applicationData} />
          )}

          {activeNav === "config" && <StudentSettings />}
        </div>
      </main>
    </div>
  );
}

