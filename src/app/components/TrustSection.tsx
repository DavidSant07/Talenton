import { motion } from "motion/react";
import {
  Code2,
  GraduationCap,
  Heart,
  Rocket,
  Store,
  Users,
  type LucideIcon,
} from "lucide-react";

interface AllyItem {
  icon: LucideIcon;
  label: string;
  color: string;
  background: string;
  examples: string[];
}

const ALLY_NETWORK: AllyItem[] = [
  {
    icon: GraduationCap,
    label: "Universidades",
    color: "#2563EB",
    background: "#EFF6FF",
    examples: ["UCH", "PUCP", "UNI"],
  },
  {
    icon: Heart,
    label: "ONGs",
    color: "#10B981",
    background: "#D1FAE5",
    examples: ["Manos Unidas", "Aula Solidaria"],
  },
  {
    icon: Rocket,
    label: "Startups",
    color: "#F59E0B",
    background: "#FEF3C7",
    examples: ["TechPeru", "ImpactLab"],
  },
  {
    icon: Store,
    label: "Emprendimientos",
    color: "#8B5CF6",
    background: "#EDE9FE",
    examples: ["Emprende Norte", "LocalBiz"],
  },
  {
    icon: Code2,
    label: "Comunidades Tech",
    color: "#EC4899",
    background: "#FCE7F3",
    examples: ["ComunidadTech U", "DevHub"],
  },
  {
    icon: Users,
    label: "Org. Estudiantiles",
    color: "#06B6D4",
    background: "#CFFAFE",
    examples: ["AIESEC", "SIFE"],
  },
];

function AllyCard({ ally, index }: { ally: AllyItem; index: number }) {
  const Icon = ally.icon;

  return (
    <motion.article
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ delay: index * 0.06, duration: 0.45 }}
      whileHover={{ scale: 1.05, y: -4 }}
      className="cursor-default rounded-2xl border border-slate-100 bg-white p-5 text-center transition-all duration-300 hover:shadow-lg"
    >
      <div
        className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl"
        style={{ backgroundColor: ally.background }}
      >
        <Icon className="h-6 w-6" style={{ color: ally.color }} />
      </div>

      <h3 className="mb-2 text-[0.8125rem] font-bold leading-tight text-[#0F172A]">
        {ally.label}
      </h3>

      <div className="space-y-0.5">
        {ally.examples.map((example) => (
          <p key={example} className="text-xs text-slate-400">
            {example}
          </p>
        ))}
      </div>
    </motion.article>
  );
}

export function TrustSection() {
  return (
    <section className="bg-[#F8FAFC] px-4 py-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
          className="mb-14 text-center"
        >
          <h2 className="mb-4 text-[clamp(1.75rem,4vw,2.75rem)] font-extrabold text-[#0F172A]">
            Una comunidad construida con aliados
          </h2>

          <p className="mx-auto max-w-2xl text-lg leading-8 text-slate-500">
            Talenton puede conectar universidades, ONGs, startups,
            emprendimientos, comunidades tecnológicas y organizaciones
            estudiantiles.
          </p>
        </motion.div>

        <div className="mb-12 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {ALLY_NETWORK.map((ally, index) => (
            <AllyCard key={ally.label} ally={ally} index={index} />
          ))}
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
          className="text-center text-[1.0625rem] font-semibold text-slate-500"
        >
          “Construimos una red donde el talento joven y las organizaciones
          crecen juntos.”
        </motion.p>
      </div>
    </section>
  );
}