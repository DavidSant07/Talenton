import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertCircle,
  ArrowLeft,
  Award,
  BarChart2,
  Calendar,
  CheckCircle,
  Clock,
  Flag,
  MapPin,
  Send,
  Users,
  X,
  Zap,
} from "lucide-react";
import { useApp, type Opportunity } from "../context/AppContext";
import { supabase } from "../lib/supabase";
import { ReportOpportunityModal } from "./ReportOpportunityModal";

interface DetailCardProps {
  title: string;
  children: ReactNode;
  delay?: number;
}

interface ApplyModalProps {
  opportunity: Opportunity;
  message: string;
  whyInterested: string;
  availability: string;
  sending: boolean;
  sent: boolean;
  onMessageChange: (value: string) => void;
  onWhyInterestedChange: (value: string) => void;
  onAvailabilityChange: (value: string) => void;
  onClose: () => void;
  onSend: () => void;
}

interface StudentProfileRow {
  full_name: string | null;
  email: string | null;
  career: string | null;
  university: string | null;
  bio: string | null;
  location: string | null;
  skills: string[] | null;
  cv_path: string | null;
}

function getMissingProfileRequirements(profile: StudentProfileRow) {
  const hasSkills = Array.isArray(profile.skills) && profile.skills.length > 0;

  return [
    [profile.full_name?.trim(), "Nombre completo"],
    [profile.email?.trim(), "Correo electrónico"],
    [profile.career?.trim(), "Carrera"],
    [profile.university?.trim(), "Universidad"],
    [
      (profile.bio?.trim().length || 0) >= 20,
      "Presentación personal de al menos 20 caracteres",
    ],
    [profile.location?.trim(), "Ubicación"],
    [hasSkills, "Al menos una habilidad"],
    [profile.cv_path?.trim(), "CV cargado"],
  ]
    .filter(([complete]) => !complete)
    .map(([, label]) => String(label));
}

const AVAILABILITY_OPTIONS = [
  "Tiempo completo",
  "Medio tiempo",
  "Fines de semana",
  "Tardes",
  "Remoto flexible",
];

function DetailCard({ title, children, delay = 0 }: DetailCardProps) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.45 }}
      className="rounded-3xl border border-slate-100 bg-white p-6"
    >
      <h2 className="mb-3 text-base font-bold text-[#0F172A]">{title}</h2>
      {children}
    </motion.article>
  );
}

function OpportunityHeader({ opportunity }: { opportunity: Opportunity }) {
  const infoItems = [
    { icon: MapPin, label: opportunity.modality },
    { icon: Clock, label: opportunity.duration },
    { icon: Users, label: `${opportunity.vacancies} vacantes` },
    { icon: BarChart2, label: opportunity.difficulty },
    { icon: Calendar, label: `Cierra: ${opportunity.deadline}` },
  ];

  return (
    <motion.article
      initial={{ opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="rounded-3xl border border-slate-100 bg-white p-6"
    >
      <div className="mb-4 flex items-start gap-4">
        <div
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl"
          style={{ backgroundColor: opportunity.bgColor }}
        >
          <Zap className="h-6 w-6" style={{ color: opportunity.color }} />
        </div>

        <div>
          <span
            className="mb-2 inline-block rounded-full px-2.5 py-1 text-xs font-semibold"
            style={{
              backgroundColor: opportunity.bgColor,
              color: opportunity.color,
            }}
          >
            {opportunity.type}
          </span>

          <h1 className="text-[1.375rem] font-extrabold leading-tight text-[#0F172A]">
            {opportunity.title}
          </h1>

          <p className="mt-1 text-slate-500">{opportunity.org}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 text-sm text-slate-500">
        {infoItems.map((item) => {
          const Icon = item.icon;

          return (
            <div key={item.label} className="flex items-center gap-1.5">
              <Icon className="h-4 w-4" />
              {item.label}
            </div>
          );
        })}
      </div>
    </motion.article>
  );
}

function ApplicationSidebar({
  opportunity,
  applied,
  userRole,
  onApply,
  onReport,
}: {
  opportunity: Opportunity;
  applied: boolean;
  userRole?: string;
  onApply: () => void;
  onReport: () => void;
}) {
  const cannotApply = userRole === "org" || userRole === "admin";

  return (
    <aside className="space-y-4">
      <motion.div
        initial={{ opacity: 0, x: 22 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.45 }}
        className="sticky top-24 rounded-3xl border border-slate-100 bg-white p-5"
      >
        <div className="mb-4">
          <div className="mb-1 flex items-center gap-2">
            <Award className="h-4 w-4 text-amber-500" />
            <span className="text-sm font-bold text-[#0F172A]">Beneficio</span>
          </div>

          <p className="text-sm text-slate-500">{opportunity.benefit}</p>
        </div>

        <div className="mb-4">
          <p className="mb-2 text-sm font-bold text-[#0F172A]">
            Habilidades requeridas
          </p>

          <div className="flex flex-wrap gap-1.5">
            {opportunity.skills.map((skill) => (
              <span
                key={skill}
                className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>

        <div className="mb-4 grid grid-cols-2 gap-2 text-center">
          <div className="rounded-xl bg-[#F8FAFC] p-3">
            <p className="font-bold text-[#0F172A]">{opportunity.hours}h</p>
            <p className="text-xs text-slate-400">Horas est.</p>
          </div>

          <div className="rounded-xl bg-[#F8FAFC] p-3">
            <p className="font-bold text-[#0F172A]">{opportunity.vacancies}</p>
            <p className="text-xs text-slate-400">Vacantes</p>
          </div>
        </div>

        {cannotApply ? (
          <div className="rounded-xl border border-amber-200 bg-amber-100 p-3">
            <p className="text-center text-sm text-amber-800">
              Solo los estudiantes pueden postular a oportunidades.
            </p>
          </div>
        ) : applied ? (
          <div className="rounded-xl border border-emerald-200 bg-emerald-100 p-3 text-center">
            <CheckCircle className="mx-auto mb-1 h-5 w-5 text-[#10B981]" />

            <p className="text-sm font-bold text-[#059669]">
              Postulación enviada
            </p>

            <p className="text-xs text-slate-500">En revisión</p>
          </div>
        ) : (
          <button
            type="button"
            onClick={onApply}
            className="w-full rounded-xl py-3.5 font-bold text-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
            style={{ backgroundColor: opportunity.color }}
          >
            Postular
          </button>
        )}

        <button
          type="button"
          onClick={onReport}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 py-2.5 text-xs font-bold text-red-500 transition-colors hover:bg-red-50"
        >
          <Flag className="h-3.5 w-3.5" />
          Reportar oportunidad
        </button>
      </motion.div>
    </aside>
  );
}

function ProfileRequirementsModal({
  loading,
  requirements,
  checkError,
  onClose,
  onCompleteProfile,
}: {
  loading: boolean;
  requirements: string[];
  checkError: string;
  onClose: () => void;
  onCompleteProfile: () => void;
}) {
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      >
        <motion.section
          initial={{ opacity: 0, scale: 0.92, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 12 }}
          onClick={(event) => event.stopPropagation()}
          className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl"
        >
          <div className="mb-5 flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-100">
                <AlertCircle className="h-5 w-5 text-amber-600" />
              </div>

              <div>
                <h2 className="text-lg font-extrabold text-[#0F172A]">
                  Completa tu perfil para postular
                </h2>

                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Esta información permite que la organización evalúe tu
                  postulación de forma profesional.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
              aria-label="Cerrar requisitos del perfil"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              Verificando la información de tu perfil...
            </div>
          ) : checkError ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-600">
              {checkError}
            </div>
          ) : (
            <>
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
                <p className="text-sm font-bold text-amber-900">
                  Te falta completar:
                </p>

                <ul className="mt-3 space-y-2">
                  {requirements.map((requirement) => (
                    <li
                      key={requirement}
                      className="flex items-start gap-2 text-sm leading-6 text-amber-800"
                    >
                      <AlertCircle className="mt-1 h-4 w-4 shrink-0 text-amber-600" />
                      {requirement}
                    </li>
                  ))}
                </ul>
              </div>

              <p className="mt-4 text-sm leading-6 text-slate-500">
                Los logros, enlaces de LinkedIn y portafolio son opcionales.
              </p>
            </>
          )}

          <div className="mt-6 flex gap-3 border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-bold text-slate-600 transition-colors hover:bg-slate-50"
            >
              Ahora no
            </button>

            <button
              type="button"
              onClick={onCompleteProfile}
              className="flex-1 rounded-xl bg-amber-500 py-3 text-sm font-bold text-white transition-colors hover:bg-amber-600"
            >
              Completar mi perfil
            </button>
          </div>
        </motion.section>
      </motion.div>
    </AnimatePresence>
  );
}

function ApplyModal({
  opportunity,
  message,
  whyInterested,
  availability,
  sending,
  sent,
  onMessageChange,
  onWhyInterestedChange,
  onAvailabilityChange,
  onClose,
  onSend,
}: ApplyModalProps) {
  const canSend =
    message.trim().length >= 10 &&
    whyInterested.trim().length >= 10 &&
    Boolean(availability.trim());

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 12 }}
          onClick={(event) => event.stopPropagation()}
          className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl"
        >
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-extrabold text-[#0F172A]">
              Postular a esta oportunidad
            </h3>

            <button
              type="button"
              onClick={onClose}
              disabled={sending}
              className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-[#0F172A] disabled:opacity-50"
              aria-label="Cerrar postulación"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mb-5 rounded-2xl bg-[#F8FAFC] p-3">
            <p className="text-sm font-semibold text-[#0F172A]">
              {opportunity.title}
            </p>

            <p className="text-sm text-slate-500">{opportunity.org}</p>
          </div>

          {sent ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              className="py-6 text-center"
            >
              <CheckCircle className="mx-auto mb-3 h-12 w-12 text-[#10B981]" />

              <p className="text-base font-bold text-[#059669]">
                ¡Postulación enviada!
              </p>

              <p className="mt-1 text-sm text-slate-500">
                La organización podrá revisar tu perfil y tu mensaje.
              </p>
            </motion.div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-100 p-3">
                <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />

                <p className="text-xs font-medium leading-5 text-amber-800">
                  Asegúrate de que tu perfil y CV estén actualizados en tu
                  dashboard antes de postular.
                </p>
              </div>

              <TextAreaField
                label="Mensaje para la organización *"
                value={message}
                onChange={onMessageChange}
                rows={4}
                placeholder="Preséntate brevemente, menciona tus habilidades y explica qué puedes aportar."
              />

              <TextAreaField
                label="¿Por qué te interesa esta oportunidad? *"
                value={whyInterested}
                onChange={onWhyInterestedChange}
                rows={3}
                placeholder="Explica tu motivación y lo que esperas aprender."
              />

              <div>
                <label className="mb-1.5 block text-sm font-bold text-[#0F172A]">
                  Disponibilidad
                </label>

                <select
                  value={availability}
                  onChange={(event) =>
                    onAvailabilityChange(event.target.value)
                  }
                  className="w-full appearance-none rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-3 outline-none transition-all focus:border-[#2563EB]"
                >
                  {AVAILABILITY_OPTIONS.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
              </div>

              {!canSend && (
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span>
                    Escribe al menos 10 caracteres en el mensaje y la
                    motivación para enviar la postulación.
                  </span>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={sending}
                  className="flex-1 rounded-xl border border-slate-200 py-3 font-semibold text-slate-500 transition-colors hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancelar
                </button>

                <button
                  type="button"
                  onClick={onSend}
                  disabled={!canSend || sending}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#2563EB] py-3 font-bold text-white transition-all hover:bg-[#1D4ED8] disabled:opacity-50"
                >
                  {sending ? (
                    "Enviando..."
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Enviar postulación
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

function TextAreaField({
  label,
  value,
  onChange,
  rows,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows: number;
  placeholder: string;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-bold text-[#0F172A]">
        {label}
      </label>

      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={rows}
        placeholder={placeholder}
        className="w-full resize-none rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-3 outline-none transition-all focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/20"
      />
    </div>
  );
}

export function OpportunityDetail({ opp }: { opp: Opportunity }) {
  const { user, hasApplied, addApplication, setShowAuthGuard, navigate } =
    useApp();

  const [showModal, setShowModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [showProfileRequirementsModal, setShowProfileRequirementsModal] =
    useState(false);

  const [message, setMessage] = useState("");
  const [whyInterested, setWhyInterested] = useState("");
  const [availability, setAvailability] = useState("Fines de semana");

  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);
  const [missingProfileRequirements, setMissingProfileRequirements] =
    useState<string[]>([]);
  const [profileCheckError, setProfileCheckError] = useState("");

  const applied = hasApplied(opp.id);

  useEffect(() => {
    const studentId = user?.role === "student" ? user.id : "";

    if (!studentId) {
      setMissingProfileRequirements([]);
      setProfileCheckError("");
      setProfileLoading(false);
      return;
    }

    let active = true;

    const checkStudentProfile = async () => {
      setProfileLoading(true);
      setProfileCheckError("");

      const { data, error } = await supabase
        .from("profiles")
        .select(
          "full_name, email, career, university, bio, location, skills, cv_path"
        )
        .eq("id", studentId)
        .maybeSingle();

      if (!active) return;

      if (error || !data) {
        setMissingProfileRequirements([]);
        setProfileCheckError(
          "No pudimos verificar tu perfil. Ingresa a Mi perfil y guarda tus datos antes de postular."
        );
        setProfileLoading(false);
        return;
      }

      setMissingProfileRequirements(
        getMissingProfileRequirements(data as StudentProfileRow)
      );
      setProfileLoading(false);
    };

    void checkStudentProfile();

    return () => {
      active = false;
    };
  }, [user?.id, user?.role]);

  const closeApplyModal = () => {
    if (sending) return;

    setShowModal(false);
    setSent(false);
  };

  const completeProfile = () => {
    setShowProfileRequirementsModal(false);
    window.sessionStorage.setItem("talenton_student_tab", "perfil");
    navigate("dashboard-talento");
  };

  const handleApplyClick = () => {
    if (!user) {
      setShowAuthGuard(true);
      return;
    }

    if (user.role !== "student") return;

    if (
      profileLoading ||
      profileCheckError ||
      missingProfileRequirements.length > 0
    ) {
      setShowProfileRequirementsModal(true);
      return;
    }

    setShowModal(true);
  };

  const handleReportClick = () => {
    if (!user) {
      setShowAuthGuard(true);
      return;
    }

    if (user.role === "admin") return;

    setShowReportModal(true);
  };

  const handleSend = async () => {
    if (!message.trim() || !whyInterested.trim() || sending) return;

    setSending(true);

    const finalMessage = [
      `Mensaje: ${message.trim()}`,
      `Motivación: ${whyInterested.trim()}`,
      `Disponibilidad: ${availability}`,
    ].join("\n\n");

    try {
      const wasSaved = await addApplication(opp, finalMessage);

      if (!wasSaved) return;

      setSent(true);

      window.setTimeout(() => {
        setShowModal(false);
        setSent(false);
        setMessage("");
        setWhyInterested("");
        setAvailability("Fines de semana");
      }, 1500);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pt-20">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center gap-2 text-sm text-slate-400">
          <button
            type="button"
            onClick={() => navigate("oportunidades")}
            className="flex items-center gap-1 transition-colors hover:text-[#2563EB]"
          >
            <ArrowLeft className="h-4 w-4" />
            Oportunidades
          </button>

          <span>/</span>

          <span className="max-w-xs truncate text-slate-500">
            {opp.title}
          </span>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <main className="space-y-5 lg:col-span-2">
            <OpportunityHeader opportunity={opp} />

            <DetailCard title="Descripción" delay={0.1}>
              <p className="leading-7 text-slate-600">{opp.description}</p>
            </DetailCard>

            <DetailCard title="Objetivo" delay={0.15}>
              <p className="leading-7 text-slate-600">{opp.objective}</p>
            </DetailCard>

            <DetailCard title="Actividades a realizar" delay={0.2}>
              <ul className="space-y-2">
                {opp.activities.map((activity) => (
                  <li key={activity} className="flex items-start gap-3">
                    <CheckCircle
                      className="mt-0.5 h-4 w-4 shrink-0"
                      style={{ color: opp.color }}
                    />

                    <span className="text-[0.9375rem] leading-6 text-slate-600">
                      {activity}
                    </span>
                  </li>
                ))}
              </ul>
            </DetailCard>
          </main>

          <ApplicationSidebar
            opportunity={opp}
            applied={applied}
            userRole={user?.role}
            onApply={handleApplyClick}
            onReport={handleReportClick}
          />
        </div>
      </div>

      {showModal && (
        <ApplyModal
          opportunity={opp}
          message={message}
          whyInterested={whyInterested}
          availability={availability}
          sending={sending}
          sent={sent}
          onMessageChange={setMessage}
          onWhyInterestedChange={setWhyInterested}
          onAvailabilityChange={setAvailability}
          onClose={closeApplyModal}
          onSend={() => void handleSend()}
        />
      )}

      {showProfileRequirementsModal && (
        <ProfileRequirementsModal
          loading={profileLoading}
          requirements={missingProfileRequirements}
          checkError={profileCheckError}
          onClose={() => setShowProfileRequirementsModal(false)}
          onCompleteProfile={completeProfile}
        />
      )}

      {showReportModal && user && (
        <ReportOpportunityModal
          opportunityId={opp.id}
          opportunityTitle={opp.title}
          reporterId={user.id}
          onClose={() => setShowReportModal(false)}
        />
      )}
    </div>
  );
}

