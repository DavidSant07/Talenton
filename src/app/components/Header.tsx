import { useEffect, useState } from "react";
import {
  ChevronDown,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useApp, type UserRole } from "../context/AppContext";

type HeaderPage =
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

interface HeaderProps {
  currentPage: HeaderPage | string;
  onNavigate: (page: string) => void;
}

const NAV_ITEMS: { label: string; page: HeaderPage }[] = [
  { label: "Inicio", page: "landing" },
  { label: "Talentos", page: "talentos" },
  { label: "Organizaciones", page: "organizaciones" },
  { label: "Oportunidades", page: "oportunidades" },
  { label: "Impacto", page: "impacto" },
];

function getRoleLabel(role: UserRole) {
  if (role === "student") return "Talento";
  if (role === "org") return "Organización";

  return "Administrador";
}

function getUserInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) return "U";

  return `${parts[0][0]}${parts[1]?.[0] || ""}`.toUpperCase();
}

export function Header({ currentPage, onNavigate }: HeaderProps) {
  const { user, logout } = useApp();

  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const displayName = user?.name?.trim() || "Mi cuenta";

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 16);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const goToPage = (page: string) => {
    onNavigate(page);
    setMenuOpen(false);
    setAccountMenuOpen(false);
  };

  const goToDashboard = () => {
    if (!user) {
      goToPage("auth");
      return;
    }

    if (user.role === "student") {
      goToPage("dashboard-talento");
      return;
    }

    if (user.role === "org") {
      goToPage("dashboard-org");
      return;
    }

    goToPage("admin-dashboard");
  };

  const closeSession = async () => {
    setMenuOpen(false);
    setAccountMenuOpen(false);

    await logout();
  };

  const isActivePage = (page: string) => currentPage === page;

  return (
    <header
      className={`fixed left-0 right-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur-xl"
          : "bg-white/70 backdrop-blur-md"
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between lg:h-20">
          <button
            type="button"
            onClick={() => goToPage("landing")}
            className="flex items-center gap-3 rounded-xl transition-transform duration-200 hover:scale-[1.02]"
            aria-label="Ir al inicio de TALENTON"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#2563EB] shadow-lg shadow-blue-500/20">
              <Sparkles className="h-5 w-5 text-white" />
            </div>

            <span className="text-xl font-extrabold tracking-tight text-[#0F172A]">
              TALENT
              <span className="text-[#10B981]">ON</span>
            </span>
          </button>

          <nav className="hidden items-center gap-1 lg:flex">
            {NAV_ITEMS.map((item) => (
              <button
                type="button"
                key={item.page}
                onClick={() => goToPage(item.page)}
                className={`relative rounded-xl px-4 py-2 text-sm font-medium transition-all duration-200 ${
                  isActivePage(item.page)
                    ? "text-[#2563EB]"
                    : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {item.label}

                <span
                  className={`absolute bottom-1 left-4 right-4 h-0.5 rounded-full bg-[#2563EB] transition-all duration-200 ${
                    isActivePage(item.page)
                      ? "scale-x-100 opacity-100"
                      : "scale-x-0 opacity-0"
                  }`}
                />
              </button>
            ))}
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            {user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((current) => !current)}
                  aria-expanded={accountMenuOpen}
                  aria-label="Abrir menú de cuenta"
                  className="flex items-center gap-3 rounded-2xl px-3 py-2 transition-colors hover:bg-slate-100"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-100 text-xs font-extrabold text-[#2563EB]">
                    {getUserInitials(displayName)}
                  </div>

                  <div className="max-w-40 text-left">
                    <p className="truncate text-sm font-bold text-[#0F172A]">
                      {displayName}
                    </p>

                    <p className="text-xs text-slate-500">
                      {getRoleLabel(user.role)}
                    </p>
                  </div>

                  <ChevronDown
                    className={`h-4 w-4 text-slate-400 transition-transform ${
                      accountMenuOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {accountMenuOpen && (
                    <>
                      <button
                        type="button"
                        onClick={() => setAccountMenuOpen(false)}
                        aria-label="Cerrar menú de cuenta"
                        className="fixed inset-0 z-40 cursor-default"
                      />

                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.96 }}
                        transition={{ duration: 0.16 }}
                        className="absolute right-0 top-[calc(100%+10px)] z-50 w-72 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-2xl"
                      >
                        <div className="border-b border-slate-100 bg-slate-50 px-4 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-sm font-extrabold text-[#2563EB]">
                              {getUserInitials(displayName)}
                            </div>

                            <div className="min-w-0">
                              <p className="truncate font-bold text-[#0F172A]">
                                {displayName}
                              </p>

                              <p className="mt-0.5 text-xs text-slate-500">
                                Cuenta de {getRoleLabel(user.role).toLowerCase()}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="p-2">
                          <button
                            type="button"
                            onClick={goToDashboard}
                            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-slate-700 transition-colors hover:bg-blue-50 hover:text-[#2563EB]"
                          >
                            <LayoutDashboard className="h-4 w-4" />
                            Ir a mi panel
                          </button>

                          <button
                            type="button"
                            onClick={() => goToPage("landing")}
                            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100"
                          >
                            <Home className="h-4 w-4" />
                            Página principal
                          </button>
                        </div>

                        <div className="border-t border-slate-100 p-2">
                          <button
                            type="button"
                            onClick={() => void closeSession()}
                            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-red-500 transition-colors hover:bg-red-50"
                          >
                            <LogOut className="h-4 w-4" />
                            Cerrar sesión
                          </button>
                        </div>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => goToPage("auth")}
                  className="rounded-xl px-4 py-2 text-sm font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                >
                  Iniciar sesión
                </button>

                <button
                  type="button"
                  onClick={() => goToPage("auth")}
                  className="rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1D4ED8]"
                >
                  Crear perfil
                </button>

                <button
                  type="button"
                  onClick={() => goToPage("organizaciones")}
                  className="rounded-xl border-2 border-[#10B981] px-5 py-2 text-sm font-semibold text-[#10B981] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#10B981] hover:text-white"
                >
                  Publicar oportunidad
                </button>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="rounded-xl p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 lg:hidden"
            aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
          >
            {menuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="border-t border-slate-200 bg-white shadow-xl lg:hidden"
          >
            <div className="space-y-1 px-4 py-4">
              {NAV_ITEMS.map((item) => (
                <button
                  type="button"
                  key={item.page}
                  onClick={() => goToPage(item.page)}
                  className={`block w-full rounded-xl px-4 py-3 text-left text-sm font-medium transition-colors ${
                    isActivePage(item.page)
                      ? "bg-blue-50 text-[#2563EB]"
                      : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  {item.label}
                </button>
              ))}

              <div className="mt-3 border-t border-slate-100 pt-3">
                {user ? (
                  <>
                    <div className="mb-3 flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-sm font-extrabold text-[#2563EB]">
                        {getUserInitials(displayName)}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[#0F172A]">
                          {displayName}
                        </p>

                        <p className="text-xs text-slate-500">
                          {getRoleLabel(user.role)}
                        </p>
                      </div>
                    </div>

                    <div className="grid gap-2">
                      <button
                        type="button"
                        onClick={goToDashboard}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] py-3 text-sm font-semibold text-white"
                      >
                        <LayoutDashboard className="h-4 w-4" />
                        Ir a mi panel
                      </button>

                      <button
                        type="button"
                        onClick={() => goToPage("landing")}
                        className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-700"
                      >
                        <Home className="h-4 w-4" />
                        Página principal
                      </button>

                      <button
                        type="button"
                        onClick={() => void closeSession()}
                        className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 py-3 text-sm font-semibold text-red-500"
                      >
                        <LogOut className="h-4 w-4" />
                        Cerrar sesión
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="grid gap-2">
                    <button
                      type="button"
                      onClick={() => goToPage("auth")}
                      className="w-full rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-700"
                    >
                      Iniciar sesión
                    </button>

                    <button
                      type="button"
                      onClick={() => goToPage("auth")}
                      className="w-full rounded-xl bg-[#2563EB] py-3 text-sm font-semibold text-white"
                    >
                      Crear perfil
                    </button>

                    <button
                      type="button"
                      onClick={() => goToPage("organizaciones")}
                      className="w-full rounded-xl border-2 border-[#10B981] py-3 text-sm font-semibold text-[#10B981]"
                    >
                      Publicar oportunidad
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}