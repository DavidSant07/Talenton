import { motion } from "motion/react";
import {
  AlertCircle,
  BarChart3,
  FileSearch,
  Lightbulb,
  Search,
  TrendingUp,
  UserX,
  Users,
  type LucideIcon,
} from "lucide-react";

interface ProblemItem {
  icon: LucideIcon;
  text: string;
}

interface ProblemGroup {
  title: string;
  direction: "left" | "right";
  problems: ProblemItem[];
  styles: {
    badge: string;
    lineLeft: string;
    lineRight: string;
    iconBox: string;
    iconColor: string;
    hoverBg: string;
  };
}

const TALENT_PROBLEMS: ProblemItem[] = [
  { icon: AlertCircle, text: "No tengo experiencia para conseguir trabajo." },
  { icon: Search, text: "No sé cómo demostrar mis habilidades." },
  { icon: TrendingUp, text: "Necesito participar en proyectos reales." },
  { icon: Lightbulb, text: "Quiero mejorar mi perfil profesional." },
];

const ORGANIZATION_PROBLEMS: ProblemItem[] = [
  { icon: Users, text: "Necesitamos voluntarios o jóvenes con habilidades." },
  { icon: UserX, text: "Nos cuesta encontrar personas comprometidas." },
  {
    icon: FileSearch,
    text: "No tenemos una forma simple de gestionar postulaciones.",
  },
  { icon: BarChart3, text: "Queremos medir el impacto de nuestros proyectos." },
];

const PROBLEM_GROUPS: ProblemGroup[] = [
  {
    title: "Para talentos",
    direction: "left",
    problems: TALENT_PROBLEMS,
    styles: {
      badge: "bg-blue-50 text-[#2563EB]",
      lineLeft: "from-transparent to-blue-200",
      lineRight: "from-transparent to-blue-200",
      iconBox: "bg-blue-50",
      iconColor: "text-[#2563EB]",
      hoverBg: "#EFF6FF",
    },
  },
  {
    title: "Para organizaciones",
    direction: "right",
    problems: ORGANIZATION_PROBLEMS,
    styles: {
      badge: "bg-emerald-100 text-[#059669]",
      lineLeft: "from-transparent to-emerald-200",
      lineRight: "from-transparent to-emerald-200",
      iconBox: "bg-emerald-100",
      iconColor: "text-[#10B981]",
      hoverBg: "#D1FAE5",
    },
  },
];

function ProblemColumn({ group }: { group: ProblemGroup }) {
  const moveX = group.direction === "left" ? -20 : 20;
  const hoverX = group.direction === "left" ? 4 : -4;

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, x: moveX }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.5 }}
        className="mb-6 flex items-center gap-3"
      >
        <div
          className={`h-px flex-1 bg-gradient-to-r ${group.styles.lineLeft}`}
        />

        <span
          className={`rounded-full px-4 py-1.5 text-sm font-bold ${group.styles.badge}`}
        >
          {group.title}
        </span>

        <div
          className={`h-px flex-1 bg-gradient-to-l ${group.styles.lineRight}`}
        />
      </motion.div>

      <div className="space-y-3">
        {group.problems.map((problem, index) => {
          const Icon = problem.icon;

          return (
            <motion.article
              key={problem.text}
              initial={{ opacity: 0, x: moveX }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ delay: index * 0.08, duration: 0.45 }}
              whileHover={{ x: hoverX, backgroundColor: group.styles.hoverBg }}
              className="flex cursor-default items-start gap-4 rounded-2xl border border-slate-100 bg-white p-4 transition-all duration-200"
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${group.styles.iconBox}`}
              >
                <Icon className={`h-5 w-5 ${group.styles.iconColor}`} />
              </div>

              <p className="leading-7 text-slate-600">{problem.text}</p>
            </motion.article>
          );
        })}
      </div>
    </div>
  );
}

export function ProblemSection() {
  return (
    <section className="bg-[#F8FAFC] px-4 py-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
          className="mb-16 text-center"
        >
          <h2 className="mb-2 text-[clamp(1.5rem,3.5vw,2.5rem)] font-extrabold leading-tight text-[#0F172A]">
            El problema no es la falta de talento,
          </h2>

          <h2 className="bg-gradient-to-r from-amber-500 to-red-500 bg-clip-text text-[clamp(1.5rem,3.5vw,2.5rem)] font-extrabold leading-tight text-transparent">
            es la falta de oportunidades visibles
          </h2>
        </motion.div>

        <div className="mb-16 grid gap-8 lg:grid-cols-2">
          {PROBLEM_GROUPS.map((group) => (
            <ProblemColumn key={group.title} group={group} />
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#2563EB] to-[#10B981] p-8 text-center lg:p-10"
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle,rgba(255,255,255,0.55)_1px,transparent_1px)] bg-[length:30px_30px] opacity-20" />

          <p className="relative mx-auto max-w-3xl text-[clamp(1rem,2.5vw,1.375rem)] font-semibold leading-8 text-white">
            Talenton conecta ambos lados en una sola plataforma: talento que
            quiere crecer y organizaciones que necesitan personas para generar
            impacto.
          </p>
        </motion.div>
      </div>
    </section>
  );
}