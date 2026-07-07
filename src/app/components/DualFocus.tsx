import { motion } from "motion/react";
import {
  ArrowRight,
  Award,
  BarChart2,
  Building2,
  CheckCircle,
  Code,
  Globe,
  Heart,
  Star,
  TrendingUp,
  User,
  Users,
  type LucideIcon,
} from "lucide-react";

type Page = "auth";

interface DualFocusProps {
  onNavigate: (page: Page) => void;
}

interface FeatureItem {
  icon: LucideIcon;
  label: string;
}

interface FocusCardData {
  title: string;
  description: string;
  buttonText: string;
  icon: LucideIcon;
  features: FeatureItem[];
  delay: number;
  styles: {
    card: string;
    glow: string;
    iconBox: string;
    iconColor: string;
    featureBox: string;
    featureColor: string;
    checkColor: string;
    button: string;
    hoverShadow: string;
  };
}

const TALENT_FEATURES: FeatureItem[] = [
  { icon: User, label: "Perfil profesional" },
  { icon: Code, label: "Habilidades e intereses" },
  { icon: Globe, label: "Microprácticas" },
  { icon: Heart, label: "Voluntariados" },
  { icon: Building2, label: "Proyectos reales" },
  { icon: Award, label: "Certificaciones" },
  { icon: Star, label: "Talent Score" },
];

const ORGANIZATION_FEATURES: FeatureItem[] = [
  { icon: Globe, label: "Publicación de oportunidades" },
  { icon: Users, label: "Gestión de postulantes" },
  { icon: Heart, label: "Voluntarios activos" },
  { icon: Building2, label: "Proyectos sociales" },
  { icon: BarChart2, label: "Impact Analytics" },
  { icon: TrendingUp, label: "Social Impact Score" },
];

const FOCUS_CARDS: FocusCardData[] = [
  {
    title: "Construye experiencia real",
    description:
      "Crea tu perfil, registra tus habilidades, participa en proyectos reales y fortalece tu reputación profesional antes de tu primer empleo.",
    buttonText: "Empezar como talento",
    icon: User,
    features: TALENT_FEATURES,
    delay: 0,
    styles: {
      card: "from-blue-50 to-white hover:border-[#2563EB]",
      glow: "bg-[#2563EB]",
      iconBox: "bg-[#2563EB] shadow-blue-500/30",
      iconColor: "text-[#2563EB]",
      featureBox: "bg-blue-50",
      featureColor: "text-[#2563EB]",
      checkColor: "text-[#2563EB]",
      button: "bg-[#2563EB] hover:bg-[#1D4ED8] shadow-blue-500/30",
      hoverShadow: "0 24px 48px rgba(37, 99, 235, 0.15)",
    },
  },
  {
    title: "Encuentra talento comprometido",
    description:
      "Publica oportunidades, recibe postulaciones, conecta con estudiantes y voluntarios, y mide el impacto de tus proyectos.",
    buttonText: "Registrar organización",
    icon: Building2,
    features: ORGANIZATION_FEATURES,
    delay: 0.15,
    styles: {
      card: "from-emerald-50 to-white hover:border-[#10B981]",
      glow: "bg-[#10B981]",
      iconBox: "bg-[#10B981] shadow-emerald-500/30",
      iconColor: "text-[#10B981]",
      featureBox: "bg-emerald-50",
      featureColor: "text-[#10B981]",
      checkColor: "text-[#10B981]",
      button: "bg-[#10B981] hover:bg-[#059669] shadow-emerald-500/30",
      hoverShadow: "0 24px 48px rgba(16, 185, 129, 0.15)",
    },
  },
];

function FocusCard({
  card,
  onNavigate,
}: {
  card: FocusCardData;
  onNavigate: (page: Page) => void;
}) {
  const MainIcon = card.icon;

  return (
    <motion.article
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.55, delay: card.delay }}
      whileHover={{ y: -6, boxShadow: card.styles.hoverShadow }}
      className={`group relative cursor-pointer overflow-hidden rounded-3xl border-2 border-transparent bg-gradient-to-br p-8 transition-all duration-300 ${card.styles.card}`}
    >
      <div
        className={`absolute right-0 top-0 h-32 w-32 rounded-full opacity-10 blur-3xl transition-opacity group-hover:opacity-20 ${card.styles.glow}`}
      />

      <div className="relative">
        <div
          className={`mb-6 flex h-14 w-14 items-center justify-center rounded-2xl shadow-lg ${card.styles.iconBox}`}
        >
          <MainIcon className="h-7 w-7 text-white" />
        </div>

        <h3 className="mb-3 text-2xl font-bold text-[#0F172A]">
          {card.title}
        </h3>

        <p className="mb-8 leading-7 text-slate-500">{card.description}</p>

        <ul className="mb-8 space-y-3">
          {card.features.map((feature) => {
            const Icon = feature.icon;

            return (
              <li key={feature.label} className="flex items-center gap-3">
                <div
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${card.styles.featureBox}`}
                >
                  <Icon className={`h-3.5 w-3.5 ${card.styles.featureColor}`} />
                </div>

                <span className="text-sm text-slate-600">{feature.label}</span>

                <CheckCircle
                  className={`ml-auto h-4 w-4 opacity-60 ${card.styles.checkColor}`}
                />
              </li>
            );
          })}
        </ul>

        <button
          type="button"
          onClick={() => onNavigate("auth")}
          className={`group/btn flex items-center gap-2 rounded-xl px-6 py-3 font-bold text-white shadow-lg transition-all duration-200 hover:-translate-y-0.5 ${card.styles.button}`}
        >
          {card.buttonText}
          <ArrowRight className="h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
        </button>
      </div>
    </motion.article>
  );
}

export function DualFocus({ onNavigate }: DualFocusProps) {
  return (
    <section className="bg-white px-4 py-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
          className="mb-16 text-center"
        >
          <h2 className="mb-4 text-[clamp(1.75rem,4vw,2.75rem)] font-extrabold leading-tight text-[#0F172A]">
            Un ecosistema para talentos y organizaciones
          </h2>

          <p className="mx-auto max-w-2xl text-lg leading-8 text-slate-500">
            Talenton une a quienes quieren ganar experiencia con quienes
            necesitan talento para hacer crecer sus proyectos.
          </p>
        </motion.div>

        <div className="grid gap-8 lg:grid-cols-2">
          {FOCUS_CARDS.map((card) => (
            <FocusCard
              key={card.title}
              card={card}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      </div>
    </section>
  );
}