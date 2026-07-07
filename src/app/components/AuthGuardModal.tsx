import { AnimatePresence, motion } from "motion/react";
import { X, Zap } from "lucide-react";
import { useApp } from "../context/AppContext";

export function AuthGuardModal() {
  const { showAuthGuard, setShowAuthGuard, navigate } = useApp();

  const closeModal = () => {
    setShowAuthGuard(false);
  };

  const goToAuth = () => {
    setShowAuthGuard(false);
    navigate("auth");
  };

  return (
    <AnimatePresence>
      {showAuthGuard && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeModal}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 12 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            onClick={(event) => event.stopPropagation()}
            className="relative w-full max-w-sm rounded-3xl bg-white p-8 text-center shadow-2xl"
          >
            <button
              type="button"
              onClick={closeModal}
              className="absolute right-4 top-4 rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-[#0F172A]"
              aria-label="Cerrar modal"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50">
              <Zap className="h-7 w-7 text-[#2563EB]" />
            </div>

            <h3 className="mb-2 text-xl font-extrabold text-[#0F172A]">
              Inicia sesión para continuar
            </h3>

            <p className="mb-6 text-[0.9375rem] leading-7 text-slate-500">
              Para postular, ver detalles completos o acceder a tu panel,
              primero debes iniciar sesión o crear una cuenta en TALENTON.
            </p>

            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={goToAuth}
                className="w-full rounded-xl bg-[#2563EB] py-3 font-bold text-white transition-all hover:-translate-y-0.5 hover:bg-[#1D4ED8] hover:shadow-lg"
              >
                Iniciar sesión
              </button>

              <button
                type="button"
                onClick={goToAuth}
                className="w-full rounded-xl border-2 border-[#10B981] py-3 font-bold text-[#10B981] transition-all hover:bg-[#10B981] hover:text-white"
              >
                Crear cuenta
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}