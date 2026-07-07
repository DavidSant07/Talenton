import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  Briefcase,
  CheckCircle,
  Clock,
  MapPin,
  Search,
  Users,
  X,
} from "lucide-react";
import { useApp } from "../context/AppContext";

const TYPES = [
  "Todas",
  "Voluntariado",
  "Micropráctica",
  "Reto",
  "Colaboración",
  "Proyecto",
];

export function StudentOpportunities({
  onOpenOpportunity,
}: {
  onOpenOpportunity: (opportunityId: string) => void;
}) {
  const { opportunities, hasApplied } = useApp();

  const [search, setSearch] = useState("");
  const [selectedType, setSelectedType] = useState("Todas");

  const filteredOpportunities = useMemo(() => {
    const query = search.trim().toLowerCase();

    return opportunities.filter((opportunity) => {
      if (opportunity.status !== "published") return false;

      const matchesType =
        selectedType === "Todas" || opportunity.type === selectedType;

      const content = [
        opportunity.title,
        opportunity.org,
        opportunity.area,
        opportunity.modality,
        ...opportunity.skills,
      ]
        .join(" ")
        .toLowerCase();

      return matchesType && (!query || content.includes(query));
    });
  }, [opportunities, search, selectedType]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <section>
        <h1 className="text-2xl font-extrabold text-[#0F172A]">
          Oportunidades
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Explora proyectos reales para desarrollar experiencia e impacto.
        </p>
      </section>

      <section className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar por oportunidad, organización, área o habilidad..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-10 text-sm outline-none transition-all focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/20"
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-200"
              aria-label="Limpiar búsqueda"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {TYPES.map((type) => {
            const active = selectedType === type;

            return (
              <button
                type="button"
                key={type}
                onClick={() => setSelectedType(type)}
                className={`rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${
                  active
                    ? "bg-[#2563EB] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {type}
              </button>
            );
          })}
        </div>
      </section>

      <p className="text-sm text-slate-500">
        {filteredOpportunities.length} oportunidad
        {filteredOpportunities.length === 1 ? "" : "es"} encontrada
        {filteredOpportunities.length === 1 ? "" : "s"}
      </p>

      {filteredOpportunities.length === 0 ? (
        <section className="rounded-3xl border border-dashed border-slate-200 bg-white p-10 text-center">
          <Briefcase className="mx-auto mb-3 h-10 w-10 text-slate-300" />

          <h2 className="font-bold text-[#0F172A]">
            No encontramos oportunidades
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Prueba cambiando el filtro o escribe otra búsqueda.
          </p>
        </section>
      ) : (
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredOpportunities.map((opportunity) => {
            const applied = hasApplied(opportunity.id);

            return (
              <article
                key={opportunity.id}
                className="flex flex-col rounded-3xl border border-slate-100 bg-white p-5 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md"
              >
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-2xl"
                    style={{ backgroundColor: opportunity.bgColor }}
                  >
                    <Briefcase
                      className="h-5 w-5"
                      style={{ color: opportunity.color }}
                    />
                  </div>

                  <span
                    className="rounded-full px-2.5 py-1 text-xs font-bold"
                    style={{
                      backgroundColor: opportunity.bgColor,
                      color: opportunity.color,
                    }}
                  >
                    {opportunity.type}
                  </span>
                </div>

                <h2 className="text-base font-extrabold leading-6 text-[#0F172A]">
                  {opportunity.title}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {opportunity.org}
                </p>

                <div className="mt-4 space-y-2 text-xs text-slate-500">
                  <p className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5" />
                    {opportunity.modality}
                  </p>

                  <p className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5" />
                    {opportunity.hours} horas estimadas
                  </p>

                  <p className="flex items-center gap-2">
                    <Users className="h-3.5 w-3.5" />
                    {opportunity.vacancies} vacantes
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {opportunity.skills.slice(0, 4).map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full bg-slate-100 px-2 py-1 text-[0.6875rem] text-slate-600"
                    >
                      {skill}
                    </span>
                  ))}
                </div>

                <div className="mt-5 border-t border-slate-100 pt-4">
                  {applied ? (
                    <div className="flex items-center justify-center gap-2 rounded-xl bg-emerald-50 py-2.5 text-sm font-bold text-[#059669]">
                      <CheckCircle className="h-4 w-4" />
                      Ya postulaste
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onOpenOpportunity(opportunity.id)}
                      className="flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold text-white transition-transform hover:-translate-y-0.5"
                      style={{ backgroundColor: opportunity.color }}
                    >
                      Ver oportunidad
                      <ArrowUpRight className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}