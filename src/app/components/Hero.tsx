import { motion } from "motion/react";
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle,
  Sparkles,
  Star,
  TrendingUp,
  Users,
  Zap,
  type LucideIcon,
} from "lucide-react";

type Page =
  | "landing"
  | "talentos"
  | "organizaciones"
  | "oportunidades"
  | "como-funciona"
  | "impacto"
  | "auth"
  | "dashboard-talento"
  | "dashboard-org"
  | "admin-dashboard";

interface HeroProps {
  onNavigate: (page: Page) => void;
}

interface ProfileStat {
  label: string;
  value: string;
  icon: LucideIcon;
}

const PROFILE_SKILLS = ["React", "UX/UI", "Python", "Comunicación"];

const PROFILE_STATS: ProfileStat[] = [
  { label: "Proyectos", value: "4", icon: BookOpen },
  { label: "Certs.", value: "3", icon: Award },
  { label: "Horas", value: "36h", icon: Users },
];

const ACTIVE_TALENTS = [
  { initials: "VM", className: "bg-[#2563EB]" },
  { initials: "JR", className: "bg-[#10B981]" },
  { initials: "AL", className: "bg-[#F59E0B]" },
  { initials: "MG", className: "bg-[#8B5CF6]" },
];

function DashboardPreview() {
  return (
    <motion.div
      animate={{ y: [0, -10, 0] }}
      transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      className="relative mx-auto w-full max-w-md"
    >
      <div className="rounded-3xl border border-slate-100 bg-white p-5 shadow-2xl">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-4 flex items-center gap-3"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#7C3AED] text-lg font-bold text-white">
            VM
          </div>

          <div>
            <p className="text-sm font-bold text-[#0F172A]">Valeria Mendoza</p>
            <p className="text-xs text-slate-500">Ing. de Sistemas · UCH</p>
          </div>

          <div className="ml-auto flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100">
            <Zap className="h-4 w-4 text-[#10B981]" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.35 }}
          className="mb-4"
        >
          <div className="mb-1 flex justify-between text-xs">
            <span className="text-slate-500">Perfil completado</span>
            <span className="font-semibold text-[#2563EB]">82%</span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-blue-50">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: "82%" }}
              transition={{ delay: 0.55, duration: 1.1, ease: "easeOut" }}
              className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#7C3AED]"
            />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="mb-4 grid grid-cols-2 gap-3"
        >
          <div className="rounded-2xl bg-blue-50 p-3">
            <div className="mb-1 flex items-center gap-1.5">
              <Star className="h-4 w-4 text-[#2563EB]" />
              <span className="text-xs text-slate-500">Talent Score</span>
            </div>

            <p className="text-2xl font-extrabold text-[#2563EB]">
              78
              <span className="text-sm font-normal text-slate-500">/100</span>
            </p>
          </div>

          <div className="rounded-2xl bg-emerald-100 p-3">
            <div className="mb-1 flex items-center gap-1.5">
              <TrendingUp className="h-4 w-4 text-[#10B981]" />
              <span className="text-xs text-slate-500">Impact Score</span>
            </div>

            <p className="text-2xl font-extrabold text-[#10B981]">
              84
              <span className="text-sm font-normal text-slate-500">/100</span>
            </p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.55 }}
          className="mb-4"
        >
          <p className="mb-2 text-xs text-slate-500">Habilidades registradas</p>

          <div className="flex flex-wrap gap-1.5">
            {PROFILE_SKILLS.map((skill) => (
              <span
                key={skill}
                className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600"
              >
                {skill}
              </span>
            ))}

            <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs text-amber-800">
              +8 más
            </span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.65 }}
          className="rounded-2xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] p-3 text-white"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="mb-0.5 text-xs text-white/75">
                Oportunidad recomendada
              </p>

              <p className="text-sm font-bold">Diseño UX para ONG</p>

              <p className="mt-0.5 text-xs text-white/75">
                Manos Unidas · Remoto · 2 semanas
              </p>
            </div>

            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/20">
              <ArrowRight className="h-4 w-4" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-3 flex gap-3"
        >
          {PROFILE_STATS.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="flex-1 rounded-xl bg-slate-50 p-2 text-center"
              >
                <Icon className="mx-auto mb-1 h-4 w-4 text-[#2563EB]" />

                <p className="text-xs font-extrabold text-[#0F172A]">
                  {stat.value}
                </p>

                <p className="text-xs text-slate-400">{stat.label}</p>
              </div>
            );
          })}
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, x: 18 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.95 }}
        className="absolute -right-4 top-8 w-44 rounded-2xl border border-slate-100 bg-white p-3 shadow-xl"
      >
        <div className="mb-2 flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-100">
            <Briefcase className="h-4 w-4 text-[#10B981]" />
          </div>

          <p className="text-xs font-bold text-[#0F172A]">ONG Manos Unidas</p>
        </div>

        <p className="text-xs text-slate-500">Publicó una nueva oportunidad</p>

        <div className="mt-2 flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-[#10B981]" />
          <span className="text-xs text-[#10B981]">320 horas de impacto</span>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, x: -18 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 1.1 }}
        className="absolute -left-4 bottom-16 w-40 rounded-2xl border border-amber-200 bg-amber-100 p-3 shadow-lg"
      >
        <div className="flex items-center gap-2">
          <CheckCircle className="h-4 w-4 text-amber-500" />

          <div>
            <p className="text-xs font-bold text-amber-800">+500 horas</p>
            <p className="text-xs text-amber-700">de impacto social</p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function Hero({ onNavigate }: HeroProps) {
  return (
    <section className="relative flex min-h-screen items-center overflow-hidden bg-gradient-to-br from-[#F8FAFC] via-white to-blue-50 px-4 pb-16 pt-20 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-0">
        <motion.div
          animate={{ scale: [1, 1.05, 1], opacity: [0.25, 0.45, 0.25] }}
          transition={{ duration: 6, repeat: Infinity }}
          className="absolute right-10 top-20 h-64 w-64 rounded-full bg-[#2563EB] opacity-10 blur-3xl"
        />

        <motion.div
          animate={{ scale: [1, 1.08, 1], opacity: [0.2, 0.4, 0.2] }}
          transition={{ duration: 8, repeat: Infinity, delay: 2 }}
          className="absolute bottom-20 left-10 h-96 w-96 rounded-full bg-[#10B981] opacity-10 blur-3xl"
        />

        <div className="absolute inset-0 bg-[radial-gradient(circle,#CBD5E1_1px,transparent_1px)] bg-[length:40px_40px] opacity-20" />
      </div>

      <div className="relative mx-auto w-full max-w-7xl">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-2"
            >
              <Sparkles className="h-4 w-4 text-[#2563EB]" />

              <span className="text-sm font-semibold text-[#2563EB]">
                Talento encendido. Oportunidad activa.
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.1 }}
              className="mb-6 max-w-2xl text-[clamp(2.2rem,5vw,3.75rem)] font-extrabold leading-[1.15] tracking-tight text-[#0F172A]"
            >
              Convierte tu talento en{" "}
              <span className="bg-gradient-to-r from-[#2563EB] to-[#10B981] bg-clip-text text-transparent">
                experiencia real
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.2 }}
              className="mb-8 max-w-xl text-lg leading-8 text-slate-500"
            >
              Talenton conecta estudiantes, jóvenes profesionales y voluntarios
              con proyectos, microprácticas, voluntariados y organizaciones que
              necesitan talento comprometido.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.3 }}
              className="mb-6 flex flex-wrap gap-4"
            >
              <button
                type="button"
                onClick={() => onNavigate("auth")}
                className="group flex items-center gap-2 rounded-2xl bg-[#2563EB] px-8 py-4 font-bold text-white shadow-lg shadow-blue-500/30 transition-all duration-200 hover:-translate-y-1 hover:bg-[#1D4ED8] hover:shadow-xl"
              >
                Soy talento
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate("auth")}
                className="group flex items-center gap-2 rounded-2xl border-2 border-[#10B981] px-8 py-4 font-bold text-[#10B981] transition-all duration-200 hover:-translate-y-1 hover:bg-[#10B981] hover:text-white"
              >
                Soy organización
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
            </motion.div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.45 }}
              className="text-sm text-slate-400"
            >
              Construye experiencia verificable, fortalece tu perfil y genera
              impacto social.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="mt-8 flex items-center gap-4"
            >
              <div className="flex -space-x-2">
                {ACTIVE_TALENTS.map((talent) => (
                  <div
                    key={talent.initials}
                    className={`flex h-9 w-9 items-center justify-center rounded-full border-2 border-white text-xs font-bold text-white ${talent.className}`}
                  >
                    {talent.initials}
                  </div>
                ))}
              </div>

              <div>
                <p className="text-sm font-bold text-[#0F172A]">
                  +120 talentos activos
                </p>

                <p className="text-xs text-slate-400">
                  en 18 organizaciones aliadas
                </p>
              </div>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, x: 36 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.75, delay: 0.2 }}
            className="relative flex justify-center"
          >
            <DashboardPreview />
          </motion.div>
        </div>
      </div>
    </section>
  );
}