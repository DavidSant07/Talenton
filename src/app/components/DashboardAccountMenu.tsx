import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ChevronDown,
  Home,
  LayoutDashboard,
  LogOut,
  UserRound,
  type LucideIcon,
} from "lucide-react";

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) return "U";

  return `${parts[0][0]}${parts[1]?.[0] || ""}`.toUpperCase();
}

export function DashboardAccountMenu({
  name,
  roleLabel,
  accentColor,
  primaryLabel,
  primaryIcon: PrimaryIcon,
  onGoDashboardHome,
  onGoPrimary,
  onGoLanding,
  onLogout,
}: {
  name?: string;
  roleLabel: string;
  accentColor: string;
  primaryLabel: string;
  primaryIcon: LucideIcon;
  onGoDashboardHome: () => void;
  onGoPrimary: () => void;
  onGoLanding: () => void;
  onLogout: () => void | Promise<void>;
}) {
  const [open, setOpen] = useState(false);

  const displayName = name?.trim() || "Mi cuenta";

  const runAction = (action: () => void) => {
    setOpen(false);
    action();
  };

  const handleLogout = () => {
    setOpen(false);
    void onLogout();
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-label="Abrir menú de cuenta"
        aria-expanded={open}
        className="flex items-center gap-2 rounded-2xl px-2 py-1.5 transition-colors hover:bg-slate-100"
      >
        <div
          className="flex h-9 w-9 items-center justify-center rounded-xl text-xs font-extrabold"
          style={{
            backgroundColor: `${accentColor}18`,
            color: accentColor,
          }}
        >
          {getInitials(displayName)}
        </div>

        <div className="hidden max-w-36 text-left sm:block">
          <p className="truncate text-sm font-bold text-[#0F172A]">
            {displayName}
          </p>

          <p className="text-xs text-slate-500">{roleLabel}</p>
        </div>

        <ChevronDown
          className={`hidden h-4 w-4 text-slate-400 transition-transform sm:block ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <>
            <button
              type="button"
              onClick={() => setOpen(false)}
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
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-xl text-sm font-extrabold"
                    style={{
                      backgroundColor: `${accentColor}18`,
                      color: accentColor,
                    }}
                  >
                    {getInitials(displayName)}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate font-bold text-[#0F172A]">
                      {displayName}
                    </p>

                    <p className="mt-0.5 text-xs text-slate-500">
                      Cuenta de {roleLabel.toLowerCase()}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-2">
                <MenuAction
                  icon={LayoutDashboard}
                  label="Inicio del panel"
                  onClick={() => runAction(onGoDashboardHome)}
                />

                <MenuAction
                  icon={PrimaryIcon}
                  label={primaryLabel}
                  onClick={() => runAction(onGoPrimary)}
                />

                <MenuAction
                  icon={Home}
                  label="Página principal"
                  onClick={() => runAction(onGoLanding)}
                />
              </div>

              <div className="border-t border-slate-100 p-2">
                <button
                  type="button"
                  onClick={handleLogout}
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
  );
}

function MenuAction({
  icon: Icon,
  label,
  onClick,
}: {
  icon: LucideIcon;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-slate-700 transition-colors hover:bg-blue-50 hover:text-[#2563EB]"
    >
      <Icon className="h-4 w-4" />
      {label}
    </button>
  );
}