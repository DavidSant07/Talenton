import { motion, type TargetAndTransition, type Transition } from "motion/react";
import { ArrowRight, Zap } from "lucide-react";

type Page = "auth";

interface CTASectionProps {
  onNavigate: (page: Page) => void;
}

interface DecorativeShape {
  className: string;
  animate: TargetAndTransition;
  transition: Transition;
}

const DECORATIVE_SHAPES: DecorativeShape[] = [
  {
    className:
      "left-16 top-10 h-16 w-16 rounded-2xl bg-white/10 backdrop-blur-sm",
    animate: { y: [0, -20, 0], rotate: [0, 10, 0] },
    transition: { duration: 5, repeat: Infinity, ease: "easeInOut" },
  },
  {
    className:
      "bottom-10 right-20 h-12 w-12 rounded-full bg-white/10 backdrop-blur-sm",
    animate: { y: [0, 15, 0], rotate: [0, -8, 0] },
    transition: {
      duration: 7,
      repeat: Infinity,
      ease: "easeInOut",
      delay: 1,
    },
  },
  {
    className:
      "right-32 top-20 h-8 w-8 rounded-full bg-white/10 backdrop-blur-sm",
    animate: { y: [0, -10, 0] },
    transition: {
      duration: 4,
      repeat: Infinity,
      ease: "easeInOut",
      delay: 2,
    },
  },
];

function BackgroundAnimation() {
  return (
    <>
      <motion.div
        animate={{
          background: [
            "linear-gradient(135deg, #1D4ED8 0%, #10B981 100%)",
            "linear-gradient(135deg, #2563EB 0%, #059669 100%)",
            "linear-gradient(135deg, #1D4ED8 0%, #10B981 100%)",
          ],
        }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className="absolute inset-0"
      />

      <div className="absolute inset-0 bg-[radial-gradient(circle,rgba(255,255,255,0.8)_1px,transparent_1px)] bg-[length:32px_32px] opacity-10" />

      {DECORATIVE_SHAPES.map((shape, index) => (
        <motion.div
          key={index}
          animate={shape.animate}
          transition={shape.transition}
          className={`absolute ${shape.className}`}
        />
      ))}
    </>
  );
}

export function CTASection({ onNavigate }: CTASectionProps) {
  return (
    <section className="relative overflow-hidden px-4 py-24 sm:px-6 lg:px-8">
      <BackgroundAnimation />

      <div className="relative mx-auto max-w-4xl text-center">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
          className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/20 px-4 py-2 backdrop-blur-sm"
        >
          <Zap className="h-4 w-4 text-white" />

          <span className="text-sm text-white">
            Tu experiencia empieza aquí
          </span>
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ delay: 0.1, duration: 0.55 }}
          className="mb-6 text-[clamp(2rem,5vw,3.5rem)] font-black leading-tight text-white"
        >
          Tu experiencia empieza aquí
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ delay: 0.2, duration: 0.55 }}
          className="mx-auto mb-10 max-w-2xl text-lg leading-8 text-white/85"
        >
          Activa tu talento, participa en oportunidades reales o conecta con
          personas comprometidas para impulsar tu organización.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ delay: 0.3, duration: 0.55 }}
          className="flex flex-col justify-center gap-4 sm:flex-row"
        >
          <button
            type="button"
            onClick={() => onNavigate("auth")}
            className="group flex items-center justify-center gap-2 rounded-2xl bg-white px-8 py-4 text-base font-extrabold text-[#2563EB] transition-all duration-200 hover:-translate-y-1 hover:bg-[#F8FAFC] hover:shadow-2xl"
          >
            Crear perfil como talento
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate("auth")}
            className="group flex items-center justify-center gap-2 rounded-2xl border-2 border-white/50 bg-transparent px-8 py-4 text-base font-extrabold text-white transition-all duration-200 hover:-translate-y-1 hover:border-white hover:bg-white/10"
          >
            Registrar mi organización
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>
        </motion.div>
      </div>
    </section>
  );
}