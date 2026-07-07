import { useMemo, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle,
  Search,
} from "lucide-react";
import { useApp } from "../context/AppContext";

interface OrganizationCardProps {
  organization: {
    id: string;
    name: string;
    type: string;
    description: string;
  };
  activeOpportunities: number;
  index: number;
  onViewOpportunities: () => void;
}

function OrganizationCard({
  organization,
  activeOpportunities,
  index,
  onViewOpportunities,
}: OrganizationCardProps) {
  const opportunityText =
    activeOpportunities === 1
      ? "1 oportunidad activa"
      : `${activeOpportunities} oportunidades activas`;

  return (
    <motion.article
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.45 }}
      viewport={{ once: true, amount: 0.25 }}
      className="group flex h-full flex-col rounded-3xl border border-slate-100 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
    >
      <div className="mb-4 flex items-start justify-between gap-4">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-slate-100">
          <Building2 className="h-8 w-8 text-slate-500" />
        </div>

        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
          {organization.type}
        </span>
      </div>

      <h3 className="mb-2 text-xl font-bold text-[#0F172A]">
        {organization.name}
      </h3>

      <p className="mb-6 line-clamp-3 flex-1 text-sm leading-6 text-slate-500">
        {organization.description}
      </p>

      <div className="mb-6 space-y-3 border-t border-slate-100 pt-4">
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <CheckCircle className="h-4 w-4 text-[#10B981]" />
          <span>Organización verificada</span>
        </div>

        <div className="flex items-center gap-2 text-sm text-slate-600">
          <Briefcase className="h-4 w-4 text-[#2563EB]" />
          <span>{opportunityText}</span>
        </div>
      </div>

      <button
        type="button"
        onClick={onViewOpportunities}
        className="mt-auto flex w-full items-center justify-center gap-2 rounded-xl bg-slate-100 py-3 text-sm font-semibold text-[#0F172A] transition-colors hover:bg-[#0F172A] hover:text-white"
      >
        Ver oportunidades
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
      </button>
    </motion.article>
  );
}

function EmptyOrganizations() {
  return (
    <div className="rounded-3xl border border-slate-100 bg-white py-20 text-center">
      <Building2 className="mx-auto mb-4 h-12 w-12 text-slate-300" />

      <h3 className="text-xl font-bold text-[#0F172A]">
        No se encontraron organizaciones
      </h3>

      <p className="mt-2 text-slate-500">
        Intenta ajustando los filtros de búsqueda.
      </p>
    </div>
  );
}

export function CompaniesSection() {
  const { orgRecords, opportunities, navigate } = useApp();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState("Todos");

  const approvedOrganizations = useMemo(
    () => orgRecords.filter((organization) => organization.status === "approved"),
    [orgRecords]
  );

  const organizationTypes = useMemo(() => {
    const types = approvedOrganizations.map((organization) => organization.type);
    return ["Todos", ...Array.from(new Set(types))];
  }, [approvedOrganizations]);

  const filteredOrganizations = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return approvedOrganizations.filter((organization) => {
      const matchesSearch =
        organization.name.toLowerCase().includes(normalizedSearch) ||
        organization.description.toLowerCase().includes(normalizedSearch);

      const matchesType =
        selectedType === "Todos" || organization.type === selectedType;

      return matchesSearch && matchesType;
    });
  }, [approvedOrganizations, searchTerm, selectedType]);

  const countActiveOpportunities = (organizationName: string) => {
    return opportunities.filter(
      (opportunity) =>
        opportunity.org === organizationName && opportunity.status === "published"
    ).length;
  };

  return (
    <section className="bg-[#F8FAFC] px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto mb-16 max-w-3xl text-center">
          <motion.span
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45 }}
            className="mb-6 inline-block rounded-full bg-emerald-100 px-4 py-1.5 text-sm font-bold text-[#059669]"
          >
            Red de organizaciones
          </motion.span>

          <motion.h2
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ delay: 0.1, duration: 0.45 }}
            className="text-[clamp(2rem,4vw,3rem)] font-extrabold leading-tight text-[#0F172A]"
          >
            Empresas y organizaciones asociadas
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ delay: 0.2, duration: 0.45 }}
            className="mt-6 text-lg leading-8 text-slate-500"
          >
            Conoce a las organizaciones que confían en el talento joven y
            ofrecen oportunidades reales de crecimiento e impacto social.
          </motion.p>
        </div>

        <div className="mb-10 flex flex-col items-center justify-between gap-4 md:flex-row">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

            <input
              type="text"
              placeholder="Buscar por nombre o sector..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 outline-none transition-all focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="flex w-full gap-2 overflow-x-auto pb-2 md:w-auto md:pb-0">
            {organizationTypes.map((type) => {
              const isSelected = selectedType === type;

              return (
                <button
                  type="button"
                  key={type}
                  onClick={() => setSelectedType(type)}
                  className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                    isSelected
                      ? "bg-[#0F172A] text-white"
                      : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {type}
                </button>
              );
            })}
          </div>
        </div>

        {filteredOrganizations.length === 0 ? (
          <EmptyOrganizations />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredOrganizations.map((organization, index) => (
              <OrganizationCard
                key={organization.id}
                organization={organization}
                activeOpportunities={countActiveOpportunities(organization.name)}
                index={index}
                onViewOpportunities={() => navigate("oportunidades")}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}