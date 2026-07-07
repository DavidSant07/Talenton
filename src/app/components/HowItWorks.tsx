import { useState } from "react";
import { motion } from "motion/react";
import {
  BarChart2,
  BookOpen,
  Building2,
  CheckCircle,
  Globe,
  Inbox,
  Search,
  User,
  type LucideIcon,
} from "lucide-react";

type ActiveTab = "talento" | "org";

interface StepItem {
  icon: LucideIcon;
  step: string;
  title: string;
  description: string;
}

interface TabConfig {
  label: string;
  steps: StepItem[];
  styles: {
    activeButton: string;
    inactiveButton: string;
    connector: string;
    stepBadge: string;
    iconBox: string;
    icon: string;
  };
}

const TALENT_STEPS: StepItem[] = [
  {
    icon: User,
    step: "01",
    title: "Crea tu perfil",
    description: "Registra quién eres, tus estudios y disponibilidad.",
  },
  {
    icon: BookOpen,
    step: "02",
    title: "Registra habilidades",
    description: "Añade tus habilidades, intereses y lo que quieres aprender.",
  },
  {
    icon: Search,
    step: "03",
    title: "Explora oportunidades",
    description: "Filtra y encuentra proyectos que encajen con tu perfil.",
  },
  {
    icon: CheckCircle,
    step: "04",
    title: "Participa y crece",
    description: "Construye experiencia verificable y suma a tu portafolio.",
  },
];

const ORGANIZATION_STEPS: StepItem[] = [
  {
    icon: Building2,
    step: "01",
    title: "Registra tu organización",
    description: "Crea el perfil de tu ONG, empresa o comunidad.",
  },
  {
    icon: Globe,
    step: "02",
    title: "Publica una oportunidad",
    description: "Define el proyecto, habilidades necesarias y duración.",
  },
  {
    icon: Inbox,
    step: "03",
    title: "Recibe postulaciones",
    description: "Filtra candidatos por habilidades y disponibilidad.",
  },
  {
    icon: BarChart2,
    step: "04",
    title: "Mide tu impacto",
    description: "Gestiona participantes y visualiza reportes de impacto.",
  },
];

const TAB_CONFIG: Record<ActiveTab, TabConfig> = {
  talento: {
    label: "Para talentos",
    steps: TALENT_STEPS,
    styles: {
      activeButton: "bg-[#2563EB] text-white shadow-blue-500/30",
      inactiveButton: "text-slate-500 hover:text-slate-900",
      connector: "bg-blue-100",
      stepBadge: "bg-[#2563EB]",
      iconBox: "bg-blue-50",
      icon: "text-[#2563EB]",
    },
  },
  org: {
    label: "Para organizaciones",
    steps: ORGANIZATION_STEPS,
    styles: {
      activeButton: "bg-[#10B981] text-white shadow-emerald-500/30",
      inactiveButton: "text-slate-500 hover:text-slate-900",
      connector: "bg-emerald-100",
      stepBadge: "bg-[#10B981]",
      iconBox: "bg-emerald-100",
      icon: "text-[#10B981]",
    },
  },
};

function StepCard({
  step,
  index,
  total,
  config,
  activeTab,
}: {
  step: StepItem;
  index: number;
  total: number;
  config: TabConfig;
  activeTab: ActiveTab;
}) {
  const Icon = step.icon;
  const showArrow = index < total - 1;

  return (
    <motion.article
      key={`${activeTab}-${step.step}`}
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.45 }}
      whileHover={{ y: -6 }}
      className="group relative cursor-default rounded-3xl border border-slate-100 bg-[#F8FAFC] p-6 text-center transition-all duration-300 hover:border-slate-200 hover:bg-white hover:shadow-xl"
    >
      <div
        className={`absolute -top-3 left-6 rounded-full px-3 py-1 text-xs font-bold text-white ${config.styles.stepBadge}`}
      >
        Paso {step.step}
      </div>

      <div
        className={`mx-auto mb-4 mt-2 flex h-16 w-16 items-center justify-center rounded-2xl transition-all duration-300 group-hover:scale-110 group-hover:shadow-lg ${config.styles.iconBox}`}
      >
        <Icon className={`h-8 w-8 ${config.styles.icon}`} />
      </div>

      <h3 className="mb-2 text-base font-bold text-[#0F172A]">
        {step.title}
      </h3>

      <p className="text-sm leading-6 text-slate-500">{step.description}</p>

      {showArrow && (
        <div className="absolute -right-3 top-12 z-10 hidden text-xl text-slate-300 lg:block">
          →
        </div>
      )}
    </motion.article>
  );
}

export function HowItWorks() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("talento");
  const currentConfig = TAB_CONFIG[activeTab];

  return (
    <section className="bg-white px-4 py-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
          className="mb-12 text-center"
        >
          <h2 className="mb-4 text-[clamp(1.75rem,4vw,2.75rem)] font-extrabold text-[#0F172A]">
            Cómo funciona Talenton
          </h2>

          <p className="text-lg text-slate-500">
            Un proceso simple, claro y efectivo para talentos y organizaciones.
          </p>

          <div className="mt-8 flex justify-center">
            <div className="flex gap-1 rounded-2xl bg-slate-100 p-1.5">
              {(Object.keys(TAB_CONFIG) as ActiveTab[]).map((tab) => {
                const isActive = activeTab === tab;
                const tabConfig = TAB_CONFIG[tab];

                return (
                  <button
                    type="button"
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`rounded-xl px-6 py-2.5 text-sm font-bold shadow-md transition-all duration-300 ${
                      isActive
                        ? tabConfig.styles.activeButton
                        : tabConfig.styles.inactiveButton
                    }`}
                  >
                    {tabConfig.label}
                  </button>
                );
              })}
            </div>
          </div>
        </motion.div>

        <div className="relative">
          <div
            className={`absolute left-0 right-0 top-12 mx-32 hidden h-0.5 lg:block ${currentConfig.styles.connector}`}
          />

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {currentConfig.steps.map((step, index) => (
              <StepCard
                key={`${activeTab}-${step.step}`}
                step={step}
                index={index}
                total={currentConfig.steps.length}
                config={currentConfig}
                activeTab={activeTab}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}