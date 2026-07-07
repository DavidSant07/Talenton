import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import {
  Briefcase,
  TrendingUp,
  Users,
  type LucideIcon,
} from "lucide-react";

interface CounterProps {
  target: number;
  prefix?: string;
  suffix?: string;
}

interface ImpactStat {
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  color: string;
}

interface ImpactCard {
  icon: LucideIcon;
  title: string;
  description: string;
  color: string;
  background: string;
}

const IMPACT_STATS: ImpactStat[] = [
  {
    label: "talentos registrados",
    value: 120,
    prefix: "+",
    color: "#60A5FA",
  },
  {
    label: "oportunidades publicadas",
    value: 35,
    prefix: "+",
    color: "#34D399",
  },
  {
    label: "organizaciones aliadas",
    value: 18,
    prefix: "+",
    color: "#FBBF24",
  },
  {
    label: "horas de impacto social",
    value: 500,
    prefix: "+",
    color: "#A78BFA",
  },
  {
    label: "proyectos completados",
    value: 25,
    prefix: "+",
    color: "#F87171",
  },
];

const IMPACT_CARDS: ImpactCard[] = [
  {
    icon: Briefcase,
    title: "Empleabilidad",
    description:
      "Los usuarios construyen experiencia verificable para mejorar su perfil profesional.",
    color: "#60A5FA",
    background: "rgba(96, 165, 250, 0.16)",
  },
  {
    icon: Users,
    title: "Comunidad",
    description:
      "Las organizaciones encuentran personas comprometidas para impulsar sus proyectos.",
    color: "#34D399",
    background: "rgba(52, 211, 153, 0.16)",
  },
  {
    icon: TrendingUp,
    title: "Impacto social",
    description:
      "Cada proyecto suma horas, resultados y aprendizajes medibles.",
    color: "#FBBF24",
    background: "rgba(251, 191, 36, 0.16)",
  },
];

function AnimatedCounter({ target, prefix = "", suffix = "" }: CounterProps) {
  const [value, setValue] = useState(0);
  const counterRef = useRef<HTMLSpanElement>(null);
  const hasStarted = useRef(false);

  useEffect(() => {
    const element = counterRef.current;

    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || hasStarted.current) return;

        hasStarted.current = true;

        const duration = 1200;
        const startTime = performance.now();

        const animateCounter = (currentTime: number) => {
          const elapsed = currentTime - startTime;
          const progress = Math.min(elapsed / duration, 1);
          const currentValue = Math.floor(progress * target);

          setValue(currentValue);

          if (progress < 1) {
            requestAnimationFrame(animateCounter);
          } else {
            setValue(target);
          }
        };

        requestAnimationFrame(animateCounter);
      },
      { threshold: 0.5 }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [target]);

  return (
    <span ref={counterRef}>
      {prefix}
      {value}
      {suffix}
    </span>
  );
}

function ImpactStatsGrid() {
  return (
    <div className="mb-16 grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-5">
      {IMPACT_STATS.map((stat, index) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ delay: index * 0.08, duration: 0.45 }}
          className="text-center"
        >
          <p
            className="mb-2 text-4xl font-black lg:text-5xl"
            style={{ color: stat.color }}
          >
            <AnimatedCounter
              target={stat.value}
              prefix={stat.prefix}
              suffix={stat.suffix}
            />
          </p>

          <p className="text-sm leading-6 text-white/60">{stat.label}</p>
        </motion.div>
      ))}
    </div>
  );
}

function ImpactCardItem({
  card,
  index,
}: {
  card: ImpactCard;
  index: number;
}) {
  const Icon = card.icon;

  return (
    <motion.article
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ delay: index * 0.1, duration: 0.45 }}
      whileHover={{ y: -4 }}
      className="rounded-3xl border border-white/20 bg-white/10 p-6 backdrop-blur-sm transition-all duration-300 hover:bg-white/15"
    >
      <div
        className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl"
        style={{ backgroundColor: card.background }}
      >
        <Icon className="h-6 w-6" style={{ color: card.color }} />
      </div>

      <h3 className="mb-2 text-lg font-bold text-white">{card.title}</h3>

      <p className="text-[0.9375rem] leading-7 text-white/70">
        {card.description}
      </p>
    </motion.article>
  );
}

export function ImpactSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#0F172A] via-[#1E3A5F] to-[#065F46] px-4 py-24 sm:px-6 lg:px-8">
      <div className="absolute inset-0 bg-[radial-gradient(circle,rgba(255,255,255,0.7)_1px,transparent_1px)] bg-[length:32px_32px] opacity-10" />

      <div className="relative mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
          className="mb-16 text-center"
        >
          <h2 className="mb-4 text-[clamp(1.75rem,4vw,2.75rem)] font-extrabold text-white">
            Impacto que se puede medir
          </h2>

          <p className="mx-auto max-w-xl text-lg leading-8 text-white/70">
            Talenton convierte la participación en datos visibles para talentos
            y organizaciones.
          </p>
        </motion.div>

        <ImpactStatsGrid />

        <div className="grid gap-6 md:grid-cols-3">
          {IMPACT_CARDS.map((card, index) => (
            <ImpactCardItem key={card.title} card={card} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}