import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowRight,
  Award,
  BarChart2,
  Briefcase,
  CheckCircle,
  Clock,
  TrendingUp,
  Users,
  type LucideIcon,
} from "lucide-react";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type Page = "auth";

interface OrganizationSectionProps {
  onNavigate: (page: Page) => void;
}

interface DashboardStat {
  label: string;
  value: number;
  suffix?: string;
  icon: LucideIcon;
  color: string;
  background: string;
}

const ORGANIZATION_BENEFITS = [
  "Publica proyectos, voluntariados, retos o microprácticas",
  "Recibe postulaciones organizadas",
  "Filtra por habilidades, carrera, disponibilidad e intereses",
  "Gestiona participantes seleccionados",
  "Registra horas de participación",
  "Visualiza reportes de impacto",
  "Fortalece tu comunidad y reputación social",
];

const APPLICATION_CHART_DATA = [
  { mes: "Ene", postulaciones: 8 },
  { mes: "Feb", postulaciones: 15 },
  { mes: "Mar", postulaciones: 12 },
  { mes: "Abr", postulaciones: 22 },
  { mes: "May", postulaciones: 18 },
  { mes: "Jun", postulaciones: 30 },
];

const DASHBOARD_STATS: DashboardStat[] = [
  {
    label: "Oport. activas",
    value: 8,
    icon: Briefcase,
    color: "#2563EB",
    background: "#EFF6FF",
  },
  {
    label: "Postulaciones",
    value: 64,
    icon: Users,
    color: "#10B981",
    background: "#D1FAE5",
  },
  {
    label: "Seleccionados",
    value: 21,
    icon: CheckCircle,
    color: "#F59E0B",
    background: "#FEF3C7",
  },
  {
    label: "Horas impacto",
    value: 320,
    icon: Clock,
    color: "#8B5CF6",
    background: "#EDE9FE",
  },
  {
    label: "Proyectos",
    value: 12,
    icon: Award,
    color: "#EC4899",
    background: "#FCE7F3",
  },
  {
    label: "Impact Score",
    value: 87,
    suffix: "/100",
    icon: TrendingUp,
    color: "#059669",
    background: "#A7F3D0",
  },
];

function AnimatedNumber({
  target,
  suffix = "",
}: {
  target: number;
  suffix?: string;
}) {
  const [value, setValue] = useState(0);
  const numberRef = useRef<HTMLSpanElement>(null);
  const hasStarted = useRef(false);

  useEffect(() => {
    const element = numberRef.current;

    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || hasStarted.current) return;

        hasStarted.current = true;

        const duration = 900;
        const startTime = performance.now();

        const animateValue = (currentTime: number) => {
          const elapsed = currentTime - startTime;
          const progress = Math.min(elapsed / duration, 1);

          setValue(Math.floor(progress * target));

          if (progress < 1) {
            requestAnimationFrame(animateValue);
          } else {
            setValue(target);
          }
        };

        requestAnimationFrame(animateValue);
      },
      { threshold: 0.5 }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [target]);

  return (
    <span ref={numberRef}>
      {value}
      {suffix}
    </span>
  );
}

function BenefitList() {
  return (
    <ul className="mb-10 space-y-3">
      {ORGANIZATION_BENEFITS.map((benefit, index) => (
        <motion.li
          key={benefit}
          initial={{ opacity: 0, x: -18 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ delay: index * 0.06, duration: 0.45 }}
          className="flex items-start gap-3"
        >
          <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#10B981]" />
          <span className="text-slate-600">{benefit}</span>
        </motion.li>
      ))}
    </ul>
  );
}

function OrganizationDashboardPreview() {
  return (
    <motion.div
      initial={{ opacity: 0, x: 30 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      animate={{ y: [0, -8, 0] }}
      transition={{
        opacity: { duration: 0.55 },
        x: { duration: 0.55 },
        y: { duration: 4, repeat: Infinity, ease: "easeInOut" },
      }}
      className="rounded-3xl border border-slate-100 bg-white p-6 shadow-2xl"
    >
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100">
          <Briefcase className="h-5 w-5 text-[#10B981]" />
        </div>

        <div>
          <p className="text-sm font-bold text-[#0F172A]">ONG Manos Unidas</p>
          <p className="text-xs text-slate-500">Panel de organización</p>
        </div>
      </div>

      <div className="mb-5 grid grid-cols-3 gap-3">
        {DASHBOARD_STATS.map((stat) => {
          const StatIcon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl p-3"
              style={{ backgroundColor: stat.background }}
            >
              <StatIcon
                className="mb-1 h-4 w-4"
                style={{ color: stat.color }}
              />

              <p
                className="text-lg font-extrabold"
                style={{ color: stat.color }}
              >
                <AnimatedNumber target={stat.value} suffix={stat.suffix} />
              </p>

              <p className="text-[0.6875rem] leading-snug text-slate-500">
                {stat.label}
              </p>
            </div>
          );
        })}
      </div>

      <div>
        <div className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-[#0F172A]">
          <BarChart2 className="h-4 w-4 text-[#10B981]" />
          Impact Analytics
        </div>

        <ResponsiveContainer width="100%" height={100}>
          <BarChart data={APPLICATION_CHART_DATA} barCategoryGap="30%">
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
              cursor={{ fill: "rgba(16,185,129,0.1)" }}
            />
            <Bar
              dataKey="postulaciones"
              name="Postulaciones"
              fill="#10B981"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}

export function OrganizationSection({ onNavigate }: OrganizationSectionProps) {
  return (
    <section className="bg-white px-4 py-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid items-center gap-16 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55 }}
          >
            <span className="mb-6 inline-block rounded-full bg-emerald-100 px-4 py-1.5 text-sm font-bold text-[#059669]">
              Para organizaciones
            </span>

            <h2 className="mb-4 text-[clamp(1.75rem,3.5vw,2.5rem)] font-extrabold leading-tight text-[#0F172A]">
              Publica oportunidades y conecta con talento comprometido
            </h2>

            <p className="mb-8 text-[1.0625rem] leading-8 text-slate-500">
              Talenton ayuda a ONGs, empresas, startups, emprendimientos,
              organizaciones estudiantiles y proyectos sociales a encontrar
              personas con habilidades, disponibilidad y ganas de aportar.
            </p>

            <BenefitList />

            <button
              type="button"
              onClick={() => onNavigate("auth")}
              className="group flex items-center gap-2 rounded-2xl bg-[#10B981] px-8 py-4 text-base font-bold text-white shadow-lg shadow-emerald-500/30 transition-all duration-200 hover:-translate-y-1 hover:bg-[#059669] hover:shadow-xl"
            >
              Publicar mi primera oportunidad
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
          </motion.div>

          <OrganizationDashboardPreview />
        </div>
      </div>
    </section>
  );
}