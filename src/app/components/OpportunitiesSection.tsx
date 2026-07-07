import { useState, type MouseEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Award,
  Building,
  Clock,
  MapPin,
  Users,
  Wifi,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { useApp } from "../context/AppContext";

interface FilterOption {
  label: string;
  values: string[];
}

interface OpportunityCardProps {
  opp: {
    id: string;
    title: string;
    org: string;
    type: string;
    category: string;
    modality: string;
    duration: string;
    benefit: string;
    skills: string[];
    color: string;
    bgColor: string;
  };
  index: number;
  buttonText: string;
  onOpenDetail: (id: string) => void;
  onApply: (id: string, event: MouseEvent<HTMLButtonElement>) => void;
}

const FILTER_OPTIONS: FilterOption[] = [
  { label: "Todos", values: [] },
  { label: "Voluntariados", values: ["Voluntariado", "Voluntariados"] },
  { label: "Microprácticas", values: ["Micropráctica", "Microprácticas"] },
  { label: "Retos", values: ["Reto", "Retos"] },
  { label: "Colaboraciones", values: ["Colaboración", "Colaboraciones"] },
  { label: "Remoto", values: ["Remoto"] },
  { label: "Híbrido", values: ["Híbrido"] },
  { label: "Presencial", values: ["Presencial"] },
];

const OPPORTUNITY_ICONS: Record<string, LucideIcon> = {
  Remoto: Wifi,
  Presencial: Building,
  Híbrido: Building,
  Voluntariado: Users,
  Voluntariados: Users,
  Micropráctica: Zap,
  Microprácticas: Zap,
  Colaboración: Users,
  Colaboraciones: Users,
  Reto: Zap,
  Retos: Zap,
  Proyecto: Zap,
};

function getOpportunityIcon(modality: string, type: string) {
  return OPPORTUNITY_ICONS[modality] || OPPORTUNITY_ICONS[type] || Zap;
}

function matchesFilter(
  opportunity: OpportunityCardProps["opp"],
  activeFilter: string
) {
  if (activeFilter === "Todos") return true;

  const selectedFilter = FILTER_OPTIONS.find(
    (filter) => filter.label === activeFilter
  );

  if (!selectedFilter) return true;

  const searchableValues = [
    opportunity.category,
    opportunity.modality,
    opportunity.type,
  ];

  return selectedFilter.values.some((value) =>
    searchableValues.includes(value)
  );
}

function OpportunityCard({
  opp,
  index,
  buttonText,
  onOpenDetail,
  onApply,
}: OpportunityCardProps) {
  const Icon = getOpportunityIcon(opp.modality, opp.type);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 18 }}
      transition={{ delay: index * 0.06, duration: 0.4 }}
      whileHover={{ y: -8, boxShadow: "0 20px 40px rgba(15, 23, 42, 0.12)" }}
      onClick={() => onOpenDetail(opp.id)}
      className="group flex cursor-pointer flex-col rounded-3xl border border-slate-100 bg-white p-5 transition-all duration-300"
    >
      <div className="mb-3 flex items-start justify-between">
        <div
          className="flex h-10 w-10 items-center justify-center rounded-xl"
          style={{ backgroundColor: opp.bgColor }}
        >
          <Icon className="h-5 w-5" style={{ color: opp.color }} />
        </div>

        <span
          className="rounded-full px-2.5 py-1 text-xs font-semibold"
          style={{ backgroundColor: opp.bgColor, color: opp.color }}
        >
          {opp.type}
        </span>
      </div>

      <h3 className="mb-1 flex-1 text-[0.9375rem] font-bold leading-snug text-[#0F172A]">
        {opp.title}
      </h3>

      <p className="mb-3 text-sm text-slate-500">{opp.org}</p>

      <div className="mb-3 flex flex-wrap gap-2">
        <div className="flex items-center gap-1 text-xs text-slate-500">
          <MapPin className="h-3 w-3" />
          {opp.modality}
        </div>

        <div className="flex items-center gap-1 text-xs text-slate-500">
          <Clock className="h-3 w-3" />
          {opp.duration}
        </div>
      </div>

      <div className="mb-3 flex flex-wrap gap-1.5">
        {opp.skills.slice(0, 3).map((skill) => (
          <motion.span
            key={skill}
            whileHover={{ scale: 1.05 }}
            className="rounded-full border border-slate-200 px-2 py-0.5 text-xs text-slate-600"
          >
            {skill}
          </motion.span>
        ))}
      </div>

      <div className="mb-4 flex items-center gap-1.5 text-xs">
        <Award className="h-3.5 w-3.5 text-amber-500" />
        <span className="text-amber-700">{opp.benefit}</span>
      </div>

      <button
        type="button"
        onClick={(event) => onApply(opp.id, event)}
        className="group/btn mt-auto flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold text-white transition-all duration-200"
        style={{ backgroundColor: opp.color }}
      >
        {buttonText}
        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover/btn:translate-x-1" />
      </button>
    </motion.article>
  );
}

export function OpportunitiesSection() {
  const { opportunities, user, setShowAuthGuard, navigate } = useApp();
  const [activeFilter, setActiveFilter] = useState("Todos");

  const publishedOpportunities = opportunities.filter(
    (opportunity) => opportunity.status === "published"
  );

  const visibleOpportunities = publishedOpportunities.filter((opportunity) =>
    matchesFilter(opportunity, activeFilter)
  );

  const openOpportunityDetail = (opportunityId: string) => {
    navigate(`opportunity:${opportunityId}`);
  };

  const handleApply = (
    opportunityId: string,
    event: MouseEvent<HTMLButtonElement>
  ) => {
    event.stopPropagation();

    if (!user) {
      setShowAuthGuard(true);
      return;
    }

    navigate(`opportunity:${opportunityId}`);
  };

  const getButtonText = () => {
    if (user?.role === "student") return "Postular";
    if (user?.role === "org") return "Ver detalle";
    if (user?.role === "admin") return "Revisar";
    return "Ver detalle";
  };

  return (
    <section className="bg-[#F8FAFC] px-4 py-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
          className="mb-12 text-center"
        >
          <h2 className="mb-4 text-[clamp(1.75rem,4vw,2.75rem)] font-extrabold text-[#0F172A]">
            Oportunidades para empezar a construir experiencia
          </h2>

          <p className="mx-auto max-w-2xl text-lg leading-8 text-slate-500">
            Explora proyectos, voluntariados, microprácticas, retos y
            colaboraciones publicadas por organizaciones aliadas.
          </p>
        </motion.div>

        <div className="mb-10 flex flex-wrap justify-center gap-2">
          {FILTER_OPTIONS.map((filter) => {
            const isActive = activeFilter === filter.label;

            return (
              <button
                type="button"
                key={filter.label}
                onClick={() => setActiveFilter(filter.label)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-[#2563EB] text-white shadow-md"
                    : "border border-slate-200 bg-white text-slate-500 hover:border-[#2563EB] hover:text-slate-900"
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>

        {publishedOpportunities.length === 0 ? (
          <div className="py-12 text-center text-slate-400">
            No hay oportunidades publicadas en este momento.
          </div>
        ) : visibleOpportunities.length === 0 ? (
          <div className="py-12 text-center text-slate-400">
            No se encontraron oportunidades para este filtro.
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <AnimatePresence mode="popLayout">
              {visibleOpportunities.map((opportunity, index) => (
                <OpportunityCard
                  key={opportunity.id}
                  opp={opportunity}
                  index={index}
                  buttonText={getButtonText()}
                  onOpenDetail={openOpportunityDetail}
                  onApply={handleApply}
                />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </section>
  );
}