import { useEffect, useState, type ReactNode } from "react";
import { AlertTriangle, ShieldCheck, Wrench } from "lucide-react";
import { useApp } from "../context/AppContext";
import { getPlatformSettings } from "../lib/platformSettings";

export function MaintenanceGate({
  children,
}: {
  children: ReactNode;
}) {
  const { user, currentPage, navigate } = useApp();

  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadMaintenanceStatus = async () => {
      try {
        const settings = await getPlatformSettings();

        if (active) {
          setMaintenanceMode(settings.maintenance_mode);
        }
      } catch {
        if (active) {
          setMaintenanceMode(false);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void loadMaintenanceStatus();

    return () => {
      active = false;
    };
  }, []);

  const isAdmin = user?.role === "admin";
  const isLoginScreenWithoutSession = currentPage === "auth" && !user;

  if (
    loading ||
    !maintenanceMode ||
    isAdmin ||
    isLoginScreenWithoutSession
  ) {
    return <>{children}</>;
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-6">
      <section className="w-full max-w-lg rounded-3xl border border-amber-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100">
          <Wrench className="h-8 w-8 text-amber-600" />
        </div>

        <div className="mb-4 flex justify-center">
          <span className="flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-700">
            <AlertTriangle className="h-3.5 w-3.5" />
            Mantenimiento temporal
          </span>
        </div>

        <h1 className="text-2xl font-extrabold text-[#0F172A]">
          TALENTON está en mantenimiento
        </h1>

        <p className="mt-3 leading-7 text-slate-500">
          Estamos realizando mejoras para brindarte una mejor experiencia.
          Vuelve a intentarlo más tarde.
        </p>

        <button
          type="button"
          onClick={() => navigate("auth")}
          className="mt-7 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-600 transition-colors hover:bg-slate-50"
        >
          <ShieldCheck className="h-4 w-4" />
          Acceso de administrador
        </button>
      </section>
    </main>
  );
}
