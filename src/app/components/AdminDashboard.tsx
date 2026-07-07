import { useMemo, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertCircle,
  BarChart2,
  Briefcase,
  Building2,
  CheckCircle,
  Clock,
  FileText,
  Home,
  LoaderCircle,
  Menu,
  Search,
  Settings,
  Shield,
  TrendingUp,
  UserCheck,
  Users,
  X,
  XCircle,
  Zap,
  type LucideIcon,
} from "lucide-react";
import {
  useApp,
  type Opportunity,
  type OrgRecord,
  type UserRecord,
} from "../context/AppContext";
import { NotifBell } from "./NotifBell";
import { DashboardAccountMenu } from "./DashboardAccountMenu";
import { AdminReports } from "./AdminReports";
import { AdminModeration } from "./AdminModeration";
import { AdminSettings } from "./AdminSettings";

type AdminTab =
  | "inicio"
  | "usuarios"
  | "organizaciones"
  | "oportunidades"
  | "reportes"
  | "moderacion"
  | "config";

type ConfirmationType = "approve" | "reject" | "suspend" | "activate";

interface NavItem {
  id: AdminTab;
  label: string;
  icon: LucideIcon;
}

interface BadgeConfig {
  label: string;
  color: string;
  background: string;
}

interface MetricCard {
  label: string;
  value: string;
  icon: LucideIcon;
  color: string;
  background: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: "inicio", label: "Inicio", icon: Home },
  { id: "usuarios", label: "Usuarios", icon: Users },
  { id: "organizaciones", label: "Organizaciones", icon: Building2 },
  { id: "oportunidades", label: "Oportunidades", icon: Briefcase },
  { id: "reportes", label: "Reportes", icon: BarChart2 },
  { id: "moderacion", label: "Moderación", icon: Shield },
  { id: "config", label: "Configuración", icon: Settings },
];

const ORG_STATUS_CONFIG: Record<string, BadgeConfig> = {
  approved: {
    label: "Aprobada",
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
};

const OPPORTUNITY_STATUS_CONFIG: Record<string, BadgeConfig> = {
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

const USER_ROLE_CONFIG: Record<string, BadgeConfig> = {
  student: {
    label: "Estudiante",
    color: "#2563EB",
    background: "#EFF6FF",
  },
  org: {
    label: "Organización",
    color: "#10B981",
    background: "#D1FAE5",
  },
  admin: {
    label: "Administrador",
    color: "#8B5CF6",
    background: "#EDE9FE",
  },
};

const USER_STATUS_CONFIG: Record<string, BadgeConfig> = {
  active: {
    label: "Activo",
    color: "#10B981",
    background: "#D1FAE5",
  },
  pending: {
    label: "Pendiente",
    color: "#F59E0B",
    background: "#FEF3C7",
  },
  suspended: {
    label: "Suspendido",
    color: "#EF4444",
    background: "#FEE2E2",
  },
};

function getInitials(name?: string) {
  if (!name) return "AD";

  return name
    .split(" ")
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function getBadgeConfig(
  config: Record<string, BadgeConfig>,
  value: string
): BadgeConfig {
  return (
    config[value] || {
      label: value,
      color: "#64748B",
      background: "#F1F5F9",
    }
  );
}

function StatusBadge({
  value,
  config,
}: {
  value: string;
  config: Record<string, BadgeConfig>;
}) {
  const status = getBadgeConfig(config, value);

  return (
    <span
      className="inline-flex rounded-full px-2.5 py-1 text-xs font-semibold"
      style={{
        backgroundColor: status.background,
        color: status.color,
      }}
    >
      {status.label}
    </span>
  );
}

function DashboardLogo({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-2 rounded-xl transition-transform duration-200 hover:scale-[1.02]"
      aria-label="Ir a la página principal de TALENTON"
    >
      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563EB]">
        <Zap className="h-4 w-4 text-white" fill="white" />
      </div>

      <span className="font-extrabold text-white">
        TALENT<span className="text-[#10B981]">ON</span>
      </span>
    </button>
  );
}

function ConfirmationModal({
  type,
  title,
  description,
  saving,
  onClose,
  onConfirm,
}: {
  type: ConfirmationType;
  title: string;
  description: string;
  saving: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}) {
  const isPositive = type === "approve" || type === "activate";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={saving ? undefined : onClose}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: 12 }}
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl"
      >
        <div
          className={`mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl ${
            isPositive ? "bg-emerald-100" : "bg-red-100"
          }`}
        >
          {isPositive ? (
            <CheckCircle className="h-6 w-6 text-[#10B981]" />
          ) : (
            <XCircle className="h-6 w-6 text-[#EF4444]" />
          )}
        </div>

        <h3 className="text-lg font-extrabold text-[#0F172A]">{title}</h3>

        <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>

        <div className="mt-6 flex gap-3">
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
            onClick={() => void onConfirm()}
            disabled={saving}
            className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold text-white transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
              isPositive
                ? "bg-[#10B981] hover:bg-[#059669]"
                : "bg-[#EF4444] hover:bg-[#DC2626]"
            }`}
          >
            {saving && <LoaderCircle className="h-4 w-4 animate-spin" />}
            {saving ? "Guardando..." : "Confirmar"}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function AdminSidebar({
  activeTab,
  sidebarOpen,
  adminName,
  onNavigate,
  onGoLanding,
}: {
  activeTab: AdminTab;
  sidebarOpen: boolean;
  adminName?: string;
  onNavigate: (tab: AdminTab) => void;
  onGoLanding: () => void;
}) {
  return (
    <aside
      className={`fixed left-0 top-0 z-40 flex h-screen w-64 flex-col bg-[#0F172A] transition-transform duration-300 lg:sticky ${
        sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      }`}
    >
      <div className="border-b border-white/10 p-6">
        <DashboardLogo onClick={onGoLanding} />
      </div>

      <div className="mx-4 my-4 rounded-2xl bg-white/10 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2563EB] text-xs font-bold text-white">
            {getInitials(adminName)}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-white">
              {adminName || "Administrador"}
            </p>

            <div className="mt-0.5 flex items-center gap-1">
              <Shield className="h-3 w-3 text-[#F59E0B]" />
              <span className="text-xs text-white/60">Administrador</span>
            </div>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-4">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              type="button"
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                isActive
                  ? "bg-[#2563EB] text-white shadow-md"
                  : "text-white/60 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4">
        <p className="text-center text-xs leading-5 text-white/40">
          Gestiona TALENTON desde el menú de cuenta superior.
        </p>
      </div>
    </aside>
  );
}

function DashboardHeader({
  sidebarOpen,
  adminName,
  onToggleSidebar,
  onNavigate,
  onGoLanding,
  onLogout,
}: {
  sidebarOpen: boolean;
  adminName?: string;
  onToggleSidebar: () => void;
  onNavigate: (tab: AdminTab) => void;
  onGoLanding: () => void;
  onLogout: () => void | Promise<void>;
}) {
  return (
    <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-100 bg-white/80 px-6 py-4 backdrop-blur-md">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 lg:hidden"
          aria-label="Abrir menú lateral"
        >
          {sidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>

        <div>
          <h1 className="text-lg font-extrabold text-[#0F172A]">
            Panel de administración TALENTON
          </h1>

          <p className="text-sm text-slate-500">
            Control total de la plataforma.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <NotifBell />

        <DashboardAccountMenu
          name={adminName}
          roleLabel="Administrador"
          accentColor="#2563EB"
          primaryLabel="Configuración"
          primaryIcon={Settings}
          onGoDashboardHome={() => onNavigate("inicio")}
          onGoPrimary={() => onNavigate("config")}
          onGoLanding={onGoLanding}
          onLogout={onLogout}
        />
      </div>
    </header>
  );
}

function MetricGrid({ stats }: { stats: MetricCard[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {stats.map((stat, index) => {
        const Icon = stat.icon;

        return (
          <motion.article
            key={stat.label}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05, duration: 0.35 }}
            className="rounded-2xl border border-slate-100 bg-white p-4 transition-shadow hover:shadow-md"
          >
            <div
              className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl"
              style={{ backgroundColor: stat.background }}
            >
              <Icon className="h-4 w-4" style={{ color: stat.color }} />
            </div>

            <p className="text-xl font-extrabold text-[#0F172A]">
              {stat.value}
            </p>

            <p className="text-xs leading-5 text-slate-500">{stat.label}</p>
          </motion.article>
        );
      })}
    </div>
  );
}

function OrganizationActions({
  org,
  onCompleted,
}: {
  org: OrgRecord;
  onCompleted?: () => void;
}) {
  const { approveOrg, rejectOrg } = useApp();

  const [action, setAction] = useState<"approve" | "reject" | null>(null);
  const [saving, setSaving] = useState(false);

  const handleConfirm = async () => {
    if (!action || saving) return;

    let completed = false;

    setSaving(true);

    try {
      if (action === "approve") {
        await approveOrg(org.id);
      }

      if (action === "reject") {
        await rejectOrg(org.id);
      }

      completed = true;
      setAction(null);
    } finally {
      setSaving(false);
    }

    if (completed) {
      onCompleted?.();
    }
  };

  return (
    <>
      <div className="flex shrink-0 gap-2">
        <button
          type="button"
          onClick={() => setAction("approve")}
          disabled={saving}
          className="rounded-xl bg-emerald-100 px-4 py-2.5 text-sm font-bold text-[#059669] transition-colors hover:bg-emerald-200 disabled:opacity-50"
        >
          Aprobar
        </button>

        <button
          type="button"
          onClick={() => setAction("reject")}
          disabled={saving}
          className="rounded-xl bg-red-100 px-4 py-2.5 text-sm font-bold text-[#EF4444] transition-colors hover:bg-red-200 disabled:opacity-50"
        >
          Rechazar
        </button>
      </div>

      <AnimatePresence>
        {action && (
          <ConfirmationModal
            type={action}
            saving={saving}
            title={
              action === "approve"
                ? "¿Aprobar organización?"
                : "¿Rechazar organización?"
            }
            description={
              action === "approve"
                ? `${org.name} podrá publicar oportunidades en TALENTON.`
                : `${org.name} quedará registrada como organización rechazada.`
            }
            onClose={() => setAction(null)}
            onConfirm={handleConfirm}
          />
        )}
      </AnimatePresence>
    </>
  );
}

function OrganizationReviewModal({
  org,
  onClose,
}: {
  org: OrgRecord;
  onClose: () => void;
}) {
  const { opportunities } = useApp();

  const status = getBadgeConfig(ORG_STATUS_CONFIG, org.status);

  const organizationOpportunities = opportunities.filter(
    (opportunity) => opportunity.org === org.name
  );

  const publishedCount = organizationOpportunities.filter(
    (opportunity) => opportunity.status === "published"
  ).length;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
    >
      <motion.section
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        onClick={(event) => event.stopPropagation()}
        className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
      >
        <header className="flex items-start justify-between gap-4 border-b border-slate-100 p-6">
          <div className="min-w-0">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span
                className="inline-flex rounded-full px-2.5 py-1 text-xs font-bold"
                style={{
                  backgroundColor: status.background,
                  color: status.color,
                }}
              >
                {status.label}
              </span>

              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-[#059669]">
                {org.type || "Tipo no indicado"}
              </span>
            </div>

            <h2 className="text-xl font-extrabold leading-7 text-[#0F172A]">
              {org.name}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Revisa los datos de la entidad antes de validarla.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            aria-label="Cerrar detalles de la organización"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto p-6">
          <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <ReviewInfo label="Tipo de entidad" value={org.type || "No indicado"} />
            <ReviewInfo label="Responsable" value={org.responsible || "No indicado"} />
            <ReviewInfo label="Correo de acceso" value={org.email || "No indicado"} />
            <ReviewInfo label="Fecha de registro" value={org.registeredDate || "No indicada"} />
            <ReviewInfo
              label="Oportunidades creadas"
              value={String(organizationOpportunities.length)}
            />
            <ReviewInfo
              label="Oportunidades publicadas"
              value={String(publishedCount)}
            />
          </section>

          <section className="mt-6 rounded-2xl border border-slate-100 p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100">
                <Building2 className="h-5 w-5 text-[#10B981]" />
              </div>

              <div>
                <h3 className="text-sm font-extrabold text-[#0F172A]">
                  Información de la entidad
                </h3>

                <p className="mt-1 text-sm leading-7 text-slate-600">
                  {org.description || "La organización no registró una descripción."}
                </p>
              </div>
            </div>
          </section>

          <section className="mt-6 rounded-2xl bg-slate-50 p-5">
            <h3 className="text-sm font-extrabold text-[#0F172A]">
              Validación administrativa
            </h3>

            <p className="mt-2 text-sm leading-7 text-slate-600">
              Confirma que el tipo de entidad, la persona responsable y la
              descripción correspondan a una organización apta para publicar
              oportunidades en TALENTON.
            </p>
          </section>
        </div>

        <footer className="flex flex-col gap-3 border-t border-slate-100 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-5 text-slate-500">
            La aprobación habilita a la organización para publicar oportunidades.
          </p>

          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-600 transition-colors hover:bg-slate-50"
            >
              Cerrar
            </button>

            {org.status === "pending" && (
              <OrganizationActions org={org} onCompleted={onClose} />
            )}
          </div>
        </footer>
      </motion.section>
    </motion.div>
  );
}

function OpportunityActions({
  opportunity,
  onCompleted,
}: {
  opportunity: Opportunity;
  onCompleted?: () => void;
}) {
  const { approveOpportunity, rejectOpportunity } = useApp();

  const [action, setAction] = useState<"approve" | "reject" | null>(null);
  const [saving, setSaving] = useState(false);

  const handleConfirm = async () => {
    if (!action || saving) return;

    let completed = false;

    setSaving(true);

    try {
      if (action === "approve") {
        await approveOpportunity(opportunity.id);
      }

      if (action === "reject") {
        await rejectOpportunity(opportunity.id);
      }

      completed = true;
      setAction(null);
    } finally {
      setSaving(false);
    }

    if (completed) {
      onCompleted?.();
    }
  };

  return (
    <>
      <div className="flex shrink-0 gap-2">
        <button
          type="button"
          onClick={() => setAction("approve")}
          disabled={saving}
          className="rounded-lg bg-emerald-100 px-3 py-1.5 text-xs font-bold text-[#059669] transition-colors hover:bg-emerald-200 disabled:opacity-50"
        >
          Aprobar
        </button>

        <button
          type="button"
          onClick={() => setAction("reject")}
          disabled={saving}
          className="rounded-lg bg-red-100 px-3 py-1.5 text-xs font-bold text-[#EF4444] transition-colors hover:bg-red-200 disabled:opacity-50"
        >
          Rechazar
        </button>
      </div>

      <AnimatePresence>
        {action && (
          <ConfirmationModal
            type={action}
            saving={saving}
            title={
              action === "approve"
                ? "¿Aprobar oportunidad?"
                : "¿Rechazar oportunidad?"
            }
            description={
              action === "approve"
                ? `La oportunidad “${opportunity.title}” será visible para los estudiantes.`
                : `La oportunidad “${opportunity.title}” quedará marcada como rechazada.`
            }
            onClose={() => setAction(null)}
            onConfirm={handleConfirm}
          />
        )}
      </AnimatePresence>
    </>
  );
}

function OpportunityReviewModal({
  opportunity,
  onClose,
}: {
  opportunity: Opportunity;
  onClose: () => void;
}) {
  const status = getBadgeConfig(OPPORTUNITY_STATUS_CONFIG, opportunity.status);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
    >
      <motion.section
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        onClick={(event) => event.stopPropagation()}
        className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
      >
        <header className="flex items-start justify-between gap-4 border-b border-slate-100 p-6">
          <div className="min-w-0">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span
                className="inline-flex rounded-full px-2.5 py-1 text-xs font-bold"
                style={{
                  backgroundColor: status.background,
                  color: status.color,
                }}
              >
                {status.label}
              </span>

              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
                {opportunity.type}
              </span>
            </div>

            <h2 className="text-xl font-extrabold leading-7 text-[#0F172A]">
              {opportunity.title}
            </h2>

            <p className="mt-1 text-sm text-slate-500">{opportunity.org}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            aria-label="Cerrar detalles de oportunidad"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto p-6">
          <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <ReviewInfo label="Modalidad" value={opportunity.modality} />
            <ReviewInfo label="Área" value={opportunity.area} />
            <ReviewInfo
              label="Vacantes"
              value={`${opportunity.vacancies} vacante${opportunity.vacancies === 1 ? "" : "s"}`}
            />
            <ReviewInfo label="Duración" value={opportunity.duration} />
            <ReviewInfo label="Horas estimadas" value={`${opportunity.hours} horas`} />
            <ReviewInfo
              label="Fecha límite"
              value={opportunity.deadline || "No indicada"}
            />
            <ReviewInfo label="Dificultad" value={opportunity.difficulty} />
            <ReviewInfo
              label="Beneficio"
              value={opportunity.benefit || "No indicado"}
              className="sm:col-span-2"
            />
          </section>

          <section className="mt-6 rounded-2xl bg-slate-50 p-5">
            <h3 className="text-sm font-extrabold text-[#0F172A]">
              Habilidades requeridas
            </h3>

            {opportunity.skills.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {opportunity.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-sm"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-2 text-sm text-slate-500">
                La organización no registró habilidades requeridas.
              </p>
            )}
          </section>

          <ReviewSection title="Descripción" content={opportunity.description} />
          <ReviewSection title="Objetivo" content={opportunity.objective} />

          <section className="mt-6 rounded-2xl border border-slate-100 p-5">
            <h3 className="text-sm font-extrabold text-[#0F172A]">
              Actividades a realizar
            </h3>

            {opportunity.activities.length > 0 ? (
              <ul className="mt-3 space-y-2">
                {opportunity.activities.map((activity, index) => (
                  <li
                    key={`${activity}-${index}`}
                    className="flex items-start gap-2 text-sm leading-6 text-slate-600"
                  >
                    <CheckCircle className="mt-1 h-4 w-4 shrink-0 text-[#10B981]" />
                    {activity}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-slate-500">
                La organización no registró actividades.
              </p>
            )}
          </section>
        </div>

        <footer className="flex flex-col gap-3 border-t border-slate-100 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-5 text-slate-500">
            Revisa la información antes de decidir si la oportunidad se publica.
          </p>

          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-600 transition-colors hover:bg-slate-50"
            >
              Cerrar
            </button>

            {opportunity.status === "pending" && (
              <OpportunityActions
                opportunity={opportunity}
                onCompleted={onClose}
              />
            )}
          </div>
        </footer>
      </motion.section>
    </motion.div>
  );
}

function ReviewInfo({
  label,
  value,
  className = "",
}: {
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <article className={`rounded-2xl border border-slate-100 bg-white p-4 ${className}`}>
      <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
        {label}
      </p>

      <p className="mt-1 text-sm font-semibold leading-6 text-[#0F172A]">
        {value}
      </p>
    </article>
  );
}

function ReviewSection({
  title,
  content,
}: {
  title: string;
  content: string;
}) {
  return (
    <section className="mt-6 rounded-2xl border border-slate-100 p-5">
      <h3 className="text-sm font-extrabold text-[#0F172A]">{title}</h3>

      <p className="mt-2 whitespace-pre-line text-sm leading-7 text-slate-600">
        {content || "No registrado."}
      </p>
    </section>
  );
}

function UserAction({ record }: { record: UserRecord }) {
  const { activateUser, suspendUser } = useApp();

  const [action, setAction] = useState<"activate" | "suspend" | null>(null);
  const [saving, setSaving] = useState(false);

  if (record.role === "admin" || record.status === "pending") {
    return <span className="text-xs text-slate-400">Sin acciones</span>;
  }

  const handleConfirm = async () => {
    if (!action || saving) return;

    setSaving(true);

    try {
      if (action === "activate") {
        await activateUser(record.id);
      }

      if (action === "suspend") {
        await suspendUser(record.id);
      }

      setAction(null);
    } finally {
      setSaving(false);
    }
  };

  const isSuspended = record.status === "suspended";

  return (
    <>
      <button
        type="button"
        onClick={() => setAction(isSuspended ? "activate" : "suspend")}
        disabled={saving}
        className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors disabled:opacity-50 ${
          isSuspended
            ? "bg-emerald-100 text-[#059669] hover:bg-emerald-200"
            : "bg-amber-100 text-amber-700 hover:bg-amber-200"
        }`}
      >
        {isSuspended ? "Activar" : "Suspender"}
      </button>

      <AnimatePresence>
        {action && (
          <ConfirmationModal
            type={action}
            saving={saving}
            title={
              action === "activate"
                ? "¿Activar usuario?"
                : "¿Suspender usuario?"
            }
            description={
              action === "activate"
                ? `${record.name} volverá a tener acceso a TALENTON.`
                : `${record.name} no podrá usar la plataforma hasta ser activado nuevamente.`
            }
            onClose={() => setAction(null)}
            onConfirm={handleConfirm}
          />
        )}
      </AnimatePresence>
    </>
  );
}

function PendingOrganizationRow({
  org,
  onReview,
}: {
  org: OrgRecord;
  onReview: (organization: OrgRecord) => void;
}) {
  return (
    <article className="flex flex-col gap-3 rounded-xl p-3 transition-colors hover:bg-[#F8FAFC] sm:flex-row sm:items-center">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100">
        <Building2 className="h-5 w-5 text-[#10B981]" />
      </div>

      <div className="min-w-0 flex-1">
        <p className="font-semibold text-[#0F172A]">{org.name}</p>

        <p className="truncate text-xs text-slate-500">
          {org.type} · {org.email}
        </p>
      </div>

      <button
        type="button"
        onClick={() => onReview(org)}
        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-bold text-[#2563EB] transition-colors hover:bg-blue-100"
      >
        <FileText className="h-3.5 w-3.5" />
        Revisar detalles
      </button>
    </article>
  );
}

function PendingOpportunityRow({
  opportunity,
  onReview,
}: {
  opportunity: Opportunity;
  onReview: (opportunity: Opportunity) => void;
}) {
  return (
    <article className="flex flex-col gap-3 rounded-xl p-3 transition-colors hover:bg-[#F8FAFC] sm:flex-row sm:items-center">
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold text-[#0F172A]">
          {opportunity.title}
        </p>

        <p className="text-xs text-slate-500">
          {opportunity.org} · {opportunity.type}
        </p>
      </div>

      <button
        type="button"
        onClick={() => onReview(opportunity)}
        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-bold text-[#2563EB] transition-colors hover:bg-blue-100"
      >
        <FileText className="h-3.5 w-3.5" />
        Revisar detalles
      </button>
    </article>
  );
}

function AdminHome({
  onReviewOrganization,
  onReviewOpportunity,
}: {
  onReviewOrganization: (organization: OrgRecord) => void;
  onReviewOpportunity: (opportunity: Opportunity) => void;
}) {
  const { applicants, opportunities, orgRecords, userRecords } = useApp();

  const pendingOrganizations = useMemo(
    () => orgRecords.filter((organization) => organization.status === "pending"),
    [orgRecords]
  );

  const pendingOpportunities = useMemo(
    () => opportunities.filter((opportunity) => opportunity.status === "pending"),
    [opportunities]
  );

  const activeStudents = userRecords.filter(
    (record) => record.role === "student" && record.status === "active"
  ).length;

  const publishedOpportunities = opportunities.filter(
    (opportunity) => opportunity.status === "published"
  ).length;

  const acceptedApplicants = applicants.filter(
    (applicant) => applicant.status === "accepted"
  ).length;

  const stats: MetricCard[] = [
    {
      label: "Usuarios registrados",
      value: String(userRecords.length),
      icon: Users,
      color: "#2563EB",
      background: "#EFF6FF",
    },
    {
      label: "Estudiantes activos",
      value: String(activeStudents),
      icon: UserCheck,
      color: "#10B981",
      background: "#D1FAE5",
    },
    {
      label: "Organizaciones",
      value: String(orgRecords.length),
      icon: Building2,
      color: "#F59E0B",
      background: "#FEF3C7",
    },
    {
      label: "Org. pendientes",
      value: String(pendingOrganizations.length),
      icon: Clock,
      color: "#EF4444",
      background: "#FEE2E2",
    },
    {
      label: "Opor. pendientes",
      value: String(pendingOpportunities.length),
      icon: AlertCircle,
      color: "#8B5CF6",
      background: "#EDE9FE",
    },
    {
      label: "Postulaciones",
      value: String(applicants.length),
      icon: FileText,
      color: "#EC4899",
      background: "#FCE7F3",
    },
    {
      label: "Oportunidades publicadas",
      value: String(publishedOpportunities),
      icon: TrendingUp,
      color: "#06B6D4",
      background: "#CFFAFE",
    },
    {
      label: "Postulantes aceptados",
      value: String(acceptedApplicants),
      icon: CheckCircle,
      color: "#10B981",
      background: "#D1FAE5",
    },
  ];

  const hasPendingItems =
    pendingOrganizations.length > 0 || pendingOpportunities.length > 0;

  return (
    <div className="space-y-5">
      {hasPendingItems && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-100 p-4">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />

          <div>
            <p className="font-bold text-amber-900">
              Elementos pendientes de revisión
            </p>

            <p className="mt-1 text-sm text-amber-700">
              {pendingOrganizations.length} organización(es) y{" "}
              {pendingOpportunities.length} oportunidad(es) esperan
              aprobación.
            </p>
          </div>
        </div>
      )}

      <MetricGrid stats={stats} />

      {pendingOrganizations.length > 0 && (
        <section className="rounded-2xl border border-slate-100 bg-white p-5">
          <h2 className="mb-4 text-base font-bold text-[#0F172A]">
            Organizaciones pendientes de validación
          </h2>

          <div className="space-y-2">
            {pendingOrganizations.map((organization) => (
              <PendingOrganizationRow
                key={organization.id}
                org={organization}
                onReview={onReviewOrganization}
              />
            ))}
          </div>
        </section>
      )}

      {pendingOpportunities.length > 0 && (
        <section className="rounded-2xl border border-slate-100 bg-white p-5">
          <h2 className="mb-4 text-base font-bold text-[#0F172A]">
            Oportunidades pendientes de aprobación
          </h2>

          <div className="space-y-2">
            {pendingOpportunities.map((opportunity) => (
              <PendingOpportunityRow
                key={opportunity.id}
                opportunity={opportunity}
                onReview={onReviewOpportunity}
              />
            ))}
          </div>
        </section>
      )}

      {!hasPendingItems && (
        <section className="rounded-3xl border border-slate-100 bg-white p-10 text-center">
          <CheckCircle className="mx-auto mb-3 h-10 w-10 text-[#10B981]" />

          <h2 className="text-lg font-bold text-[#0F172A]">
            Todo está al día
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            No hay organizaciones ni oportunidades pendientes de revisión.
          </p>
        </section>
      )}
    </div>
  );
}

function UsersTab() {
  const { userRecords } = useApp();
  const [search, setSearch] = useState("");

  const filteredUsers = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return userRecords.filter((record) =>
      [record.name, record.email, record.role]
        .join(" ")
        .toLowerCase()
        .includes(normalizedSearch)
    );
  }, [search, userRecords]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-extrabold text-[#0F172A]">
            Gestión de usuarios
          </h1>

          <p className="text-sm text-slate-500">
            Administra el acceso de estudiantes y organizaciones.
          </p>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar usuario..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-4 text-sm outline-none transition-all focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/20 sm:w-64"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white">
        <div className="hidden grid-cols-5 gap-4 border-b border-slate-100 px-5 py-3 text-xs font-bold uppercase tracking-wide text-slate-400 md:grid">
          <span className="col-span-2">Usuario</span>
          <span>Rol</span>
          <span>Estado</span>
          <span>Acciones</span>
        </div>

        {filteredUsers.length > 0 ? (
          filteredUsers.map((record) => (
            <article
              key={record.id}
              className="grid grid-cols-1 items-center gap-3 border-b border-slate-50 px-5 py-4 last:border-b-0 hover:bg-[#F8FAFC] md:grid-cols-5 md:gap-4"
            >
              <div className="min-w-0 md:col-span-2">
                <p className="truncate text-sm font-semibold text-[#0F172A]">
                  {record.name}
                </p>

                <p className="truncate text-xs text-slate-400">
                  {record.email}
                </p>
              </div>

              <StatusBadge value={record.role} config={USER_ROLE_CONFIG} />

              <StatusBadge
                value={record.status}
                config={USER_STATUS_CONFIG}
              />

              <UserAction record={record} />
            </article>
          ))
        ) : (
          <div className="p-10 text-center">
            <Search className="mx-auto mb-3 h-9 w-9 text-slate-300" />

            <p className="font-semibold text-slate-500">
              No se encontraron usuarios.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function OrganizationItem({
  org,
  onReview,
}: {
  org: OrgRecord;
  onReview: (organization: OrgRecord) => void;
}) {
  return (
    <article className="rounded-2xl border border-slate-100 bg-white p-5 transition-shadow hover:shadow-md">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100">
            <Building2 className="h-5 w-5 text-[#10B981]" />
          </div>

          <div className="min-w-0">
            <p className="truncate text-[0.9375rem] font-bold text-[#0F172A]">
              {org.name}
            </p>

            <p className="mt-1 text-sm text-slate-500">
              {org.type} · {org.responsible} · {org.registeredDate}
            </p>

            <p className="mt-1 text-xs leading-5 text-slate-400">
              {org.description || "Sin descripción registrada."}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <StatusBadge value={org.status} config={ORG_STATUS_CONFIG} />

          <button
            type="button"
            onClick={() => onReview(org)}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-bold text-[#2563EB] transition-colors hover:bg-blue-100"
          >
            <FileText className="h-4 w-4" />
            Ver detalles
          </button>
        </div>
      </div>
    </article>
  );
}

function OrganizationsTab({
  onReviewOrganization,
}: {
  onReviewOrganization: (organization: OrgRecord) => void;
}) {
  const { orgRecords } = useApp();
  const [search, setSearch] = useState("");

  const filteredOrganizations = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return orgRecords.filter((organization) =>
      [organization.name, organization.type, organization.responsible]
        .join(" ")
        .toLowerCase()
        .includes(normalizedSearch)
    );
  }, [orgRecords, search]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-extrabold text-[#0F172A]">
            Gestión de organizaciones
          </h1>

          <p className="text-sm text-slate-500">
            Revisa los datos de cada entidad antes de aprobarla o rechazarla.
          </p>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar organización..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-4 text-sm outline-none transition-all focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/20 sm:w-64"
          />
        </div>
      </div>

      {filteredOrganizations.length > 0 ? (
        <div className="space-y-3">
          {filteredOrganizations.map((organization) => (
            <OrganizationItem
              key={organization.id}
              org={organization}
              onReview={onReviewOrganization}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Building2 className="h-10 w-10 text-slate-300" />}
          title="No se encontraron organizaciones"
          description="Prueba con otro nombre, tipo o responsable."
        />
      )}
    </div>
  );
}

function OpportunityItem({
  opportunity,
  onReview,
}: {
  opportunity: Opportunity;
  onReview: (opportunity: Opportunity) => void;
}) {
  return (
    <article className="flex flex-col gap-4 rounded-2xl border border-slate-100 bg-white p-5 transition-shadow hover:shadow-md sm:flex-row sm:items-center">
      <div className="min-w-0 flex-1">
        <div className="mb-1 flex flex-wrap items-center gap-2">
          <p className="truncate font-bold text-[#0F172A]">
            {opportunity.title}
          </p>

          <StatusBadge
            value={opportunity.status}
            config={OPPORTUNITY_STATUS_CONFIG}
          />
        </div>

        <p className="text-sm text-slate-500">
          {opportunity.org} · {opportunity.type} · {opportunity.modality}
        </p>
      </div>

      <button
        type="button"
        onClick={() => onReview(opportunity)}
        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-bold text-[#2563EB] transition-colors hover:bg-blue-100"
      >
        <FileText className="h-4 w-4" />
        Ver detalles
      </button>
    </article>
  );
}

function OpportunitiesTab({
  onReviewOpportunity,
}: {
  onReviewOpportunity: (opportunity: Opportunity) => void;
}) {
  const { opportunities } = useApp();
  const [search, setSearch] = useState("");

  const filteredOpportunities = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return opportunities.filter((opportunity) =>
      [opportunity.title, opportunity.org, opportunity.type]
        .join(" ")
        .toLowerCase()
        .includes(normalizedSearch)
    );
  }, [opportunities, search]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-extrabold text-[#0F172A]">
            Revisión de oportunidades
          </h1>

          <p className="text-sm text-slate-500">
            Revisa los detalles antes de aprobar o rechazar una oportunidad.
          </p>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar oportunidad..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-4 text-sm outline-none transition-all focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/20 sm:w-64"
          />
        </div>
      </div>

      {filteredOpportunities.length > 0 ? (
        <div className="space-y-3">
          {filteredOpportunities.map((opportunity) => (
            <OpportunityItem
              key={opportunity.id}
              opportunity={opportunity}
              onReview={onReviewOpportunity}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Briefcase className="h-10 w-10 text-slate-300" />}
          title="No se encontraron oportunidades"
          description="Prueba con otro título, organización o tipo."
        />
      )}
    </div>
  );
}

function EmptyState({
  icon,
  title,
  description,
}: {
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-3xl border border-slate-100 bg-white p-10 text-center">
      <div className="mb-3 flex justify-center">{icon}</div>

      <h2 className="text-lg font-bold text-[#0F172A]">{title}</h2>

      <p className="mt-1 text-sm text-slate-500">{description}</p>
    </div>
  );
}

function UnderConstruction({ title }: { title: string }) {
  return (
    <div className="rounded-3xl border border-slate-100 bg-white p-10 text-center">
      <div className="mb-3 text-4xl">🚧</div>

      <h2 className="text-lg font-bold text-[#0F172A]">{title}</h2>

      <p className="mt-1 text-slate-500">
        Esta funcionalidad estará disponible próximamente.
      </p>
    </div>
  );
}

export function AdminDashboard() {
  const { user, logout, navigate } = useApp();

  const [activeTab, setActiveTab] = useState<AdminTab>("inicio");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [reviewOpportunity, setReviewOpportunity] =
    useState<Opportunity | null>(null);
  const [reviewOrganization, setReviewOrganization] =
    useState<OrgRecord | null>(null);

  const goToTab = (tab: AdminTab) => {
    setActiveTab(tab);
    setSidebarOpen(false);
  };

  const goToLanding = () => {
    setSidebarOpen(false);
    navigate("landing");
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

      <AdminSidebar
        activeTab={activeTab}
        sidebarOpen={sidebarOpen}
        adminName={user?.name}
        onNavigate={goToTab}
        onGoLanding={goToLanding}
      />

      <main className="min-w-0 flex-1 overflow-y-auto">
        <DashboardHeader
          sidebarOpen={sidebarOpen}
          adminName={user?.name}
          onToggleSidebar={() => setSidebarOpen((open) => !open)}
          onNavigate={goToTab}
          onGoLanding={goToLanding}
          onLogout={logout}
        />

        <div className="p-6">
          {activeTab === "inicio" && (
            <AdminHome
              onReviewOrganization={setReviewOrganization}
              onReviewOpportunity={setReviewOpportunity}
            />
          )}
          {activeTab === "usuarios" && <UsersTab />}
          {activeTab === "organizaciones" && (
            <OrganizationsTab onReviewOrganization={setReviewOrganization} />
          )}
          {activeTab === "oportunidades" && (
            <OpportunitiesTab onReviewOpportunity={setReviewOpportunity} />
          )}
          {activeTab === "reportes" && <AdminReports />}
          {activeTab === "moderacion" && <AdminModeration />}
          {activeTab === "config" && <AdminSettings />}
        </div>
      </main>

      <AnimatePresence>
        {reviewOpportunity && (
          <OpportunityReviewModal
            opportunity={reviewOpportunity}
            onClose={() => setReviewOpportunity(null)}
          />
        )}

        {reviewOrganization && (
          <OrganizationReviewModal
            org={reviewOrganization}
            onClose={() => setReviewOrganization(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
