import { useEffect, type ReactNode } from "react";
import { Toaster } from "sonner";
import {
  AppProvider,
  useApp,
  type UserRole,
} from "./context/AppContext";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { DualFocus } from "./components/DualFocus";
import { ProblemSection } from "./components/ProblemSection";
import { HowItWorks } from "./components/HowItWorks";
import { OpportunitiesSection } from "./components/OpportunitiesSection";
import { OrganizationSection } from "./components/OrganizationSection";
import { CompaniesSection } from "./components/CompaniesSection";
import { ImpactSection } from "./components/ImpactSection";
import { TrustSection } from "./components/TrustSection";
import { CTASection } from "./components/CTASection";
import { Footer } from "./components/Footer";
import { AuthPage } from "./components/AuthPage";
import { TalentDashboard } from "./components/TalentDashboard";
import { OrgDashboard } from "./components/OrgDashboard";
import { AdminDashboard } from "./components/AdminDashboard";
import { AuthGuardModal } from "./components/AuthGuardModal";
import { OpportunityDetail } from "./components/OpportunityDetail";

const PUBLIC_PAGES = [
  "landing",
  "talentos",
  "organizaciones",
  "oportunidades",
  "como-funciona",
  "impacto",
] as const;

type PublicPage = (typeof PUBLIC_PAGES)[number];

function isPublicPage(page: string): page is PublicPage {
  return (PUBLIC_PAGES as readonly string[]).includes(page);
}

function LandingPage() {
  const { navigate } = useApp();

  return (
    <div className="bg-[#F8FAFC]">
      <Hero onNavigate={navigate} />
      <DualFocus onNavigate={navigate} />
      <ProblemSection />
      <HowItWorks />
      <OpportunitiesSection />
      <OrganizationSection onNavigate={navigate} />
      <ImpactSection />
      <TrustSection />
      <CTASection onNavigate={navigate} />
      <Footer onNavigate={navigate} />
    </div>
  );
}

function TalentosPage() {
  const { navigate } = useApp();

  return (
    <div className="bg-[#F8FAFC] pt-20">
      <section className="mx-auto max-w-7xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <span className="mb-6 inline-block rounded-full bg-[#EFF6FF] px-4 py-1.5 text-sm font-bold text-[#2563EB]">
          Para talentos
        </span>

        <h1 className="mb-4 text-4xl font-extrabold leading-tight text-[#0F172A] sm:text-5xl">
          Activa tu talento. Construye experiencia. Genera impacto.
        </h1>

        <p className="mx-auto mb-8 max-w-2xl text-lg leading-8 text-slate-500">
          Conecta con proyectos reales, voluntariados y microprácticas.
          Construye un perfil profesional verificable antes de tu primer
          empleo.
        </p>

        <button
          type="button"
          onClick={() => navigate("auth")}
          className="rounded-2xl bg-[#2563EB] px-8 py-4 text-base font-bold text-white shadow-lg shadow-blue-500/30 transition-all hover:-translate-y-1 hover:bg-[#1D4ED8] hover:shadow-xl"
        >
          Crear mi perfil gratis
        </button>
      </section>

      <DualFocus onNavigate={navigate} />
      <OpportunitiesSection />
      <CTASection onNavigate={navigate} />
      <Footer onNavigate={navigate} />
    </div>
  );
}

function OrganizacionesPage() {
  const { navigate } = useApp();

  return (
    <div className="bg-[#F8FAFC] pt-20">
      <section className="mx-auto max-w-7xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <span className="mb-6 inline-block rounded-full bg-[#D1FAE5] px-4 py-1.5 text-sm font-bold text-[#059669]">
          Para organizaciones
        </span>

        <h1 className="mb-4 text-4xl font-extrabold leading-tight text-[#0F172A] sm:text-5xl">
          Encuentra talento comprometido para impulsar tu organización.
        </h1>

        <p className="mx-auto mb-8 max-w-2xl text-lg leading-8 text-slate-500">
          ONGs, empresas, startups, emprendimientos, comunidades y proyectos
          sociales ya conectan con jóvenes profesionales en TALENTON.
        </p>

        <button
          type="button"
          onClick={() => navigate("auth")}
          className="rounded-2xl bg-[#10B981] px-8 py-4 text-base font-bold text-white shadow-lg shadow-emerald-500/30 transition-all hover:-translate-y-1 hover:bg-[#059669] hover:shadow-xl"
        >
          Registrar mi organización
        </button>
      </section>

      <OrganizationSection onNavigate={navigate} />
      <CompaniesSection />
      <ImpactSection />
      <CTASection onNavigate={navigate} />
      <Footer onNavigate={navigate} />
    </div>
  );
}

function HowItWorksPage() {
  const { navigate } = useApp();

  return (
    <div className="bg-[#F8FAFC] pt-20">
      <HowItWorks />
      <CTASection onNavigate={navigate} />
      <Footer onNavigate={navigate} />
    </div>
  );
}

function OpportunitiesPage() {
  const { navigate } = useApp();

  return (
    <div className="bg-[#F8FAFC] pt-20">
      <OpportunitiesSection />
      <CTASection onNavigate={navigate} />
      <Footer onNavigate={navigate} />
    </div>
  );
}

function ImpactPage() {
  const { navigate } = useApp();

  return (
    <div className="bg-[#F8FAFC] pt-20">
      <ImpactSection />
      <TrustSection />
      <CTASection onNavigate={navigate} />
      <Footer onNavigate={navigate} />
    </div>
  );
}

function OpportunityNotFound() {
  const { navigate } = useApp();

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4 pt-20">
      <div className="max-w-md rounded-3xl border border-slate-100 bg-white p-8 text-center shadow-sm">
        <h1 className="text-xl font-extrabold text-[#0F172A]">
          Oportunidad no encontrada
        </h1>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          Esta oportunidad ya no está disponible o fue eliminada.
        </p>

        <button
          type="button"
          onClick={() => navigate("oportunidades")}
          className="mt-5 rounded-xl bg-[#2563EB] px-5 py-3 font-bold text-white transition-colors hover:bg-[#1D4ED8]"
        >
          Ver oportunidades
        </button>
      </div>
    </div>
  );
}

function ProtectedDashboard({
  requiredRole,
  children,
}: {
  requiredRole: UserRole;
  children: ReactNode;
}) {
  const { user, navigate, authLoading } = useApp();

  useEffect(() => {
    if (!authLoading && (!user || user.role !== requiredRole)) {
      navigate("auth");
    }
  }, [authLoading, navigate, requiredRole, user]);

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC]">
        <p className="text-sm font-semibold text-slate-500">
          Cargando sesión...
        </p>
      </div>
    );
  }

  if (!user || user.role !== requiredRole) {
    return null;
  }

  return (
    <>
      {children}
      <AuthGuardModal />
    </>
  );
}

function AppRouter() {
  const { currentPage, navigate, opportunities } = useApp();

  if (currentPage.startsWith("opportunity:")) {
    const opportunityId = currentPage.replace("opportunity:", "");
    const opportunity = opportunities.find(
      (item) => item.id === opportunityId
    );

    return (
      <>
        <Header currentPage="oportunidades" onNavigate={navigate} />

        {opportunity ? (
          <OpportunityDetail opp={opportunity} />
        ) : (
          <OpportunityNotFound />
        )}

        <AuthGuardModal />
      </>
    );
  }

  if (currentPage === "auth") {
    return (
      <>
        <AuthPage />
        <AuthGuardModal />
      </>
    );
  }

  if (currentPage === "dashboard-talento") {
    return (
      <ProtectedDashboard requiredRole="student">
        <TalentDashboard />
      </ProtectedDashboard>
    );
  }

  if (currentPage === "dashboard-org") {
    return (
      <ProtectedDashboard requiredRole="org">
        <OrgDashboard />
      </ProtectedDashboard>
    );
  }

  if (currentPage === "admin-dashboard") {
    return (
      <ProtectedDashboard requiredRole="admin">
        <AdminDashboard />
      </ProtectedDashboard>
    );
  }

  const activePublicPage = isPublicPage(currentPage)
    ? currentPage
    : "landing";

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Header currentPage={activePublicPage} onNavigate={navigate} />

      {activePublicPage === "landing" && <LandingPage />}
      {activePublicPage === "talentos" && <TalentosPage />}
      {activePublicPage === "organizaciones" && <OrganizacionesPage />}
      {activePublicPage === "como-funciona" && <HowItWorksPage />}
      {activePublicPage === "oportunidades" && <OpportunitiesPage />}
      {activePublicPage === "impacto" && <ImpactPage />}

      <AuthGuardModal />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Toaster position="top-right" richColors closeButton />
      <AppRouter />
    </AppProvider>
  );
}
