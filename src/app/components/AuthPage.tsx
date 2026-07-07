import {
  useEffect,
  useState,
  type ElementType,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CheckCircle,
  Eye,
  EyeOff,
  GraduationCap,
  LoaderCircle,
  ShieldAlert,
  User,
  Zap,
} from "lucide-react";
import {
  useApp,
  type RegisterResult,
} from "../context/AppContext";
import {
  getPlatformSettings,
  getRegistrationBlockMessage,
  type PlatformSettings,
} from "../lib/platformSettings";

type AuthTab = "login" | "register";
type RegisterStep = "choose" | "form";
type RegisterRole = "student" | "org";

interface FormState {
  name: string;
  email: string;
  password: string;
  confirm: string;
  career: string;
  university: string;
  orgName: string;
  orgType: string;
  responsible: string;
  description: string;
}

interface FieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  error?: string;
  type?: string;
  icon?: ElementType;
}

const INITIAL_FORM: FormState = {
  name: "",
  email: "",
  password: "",
  confirm: "",
  career: "",
  university: "",
  orgName: "",
  orgType: "ONG",
  responsible: "",
  description: "",
};

const AUTH_BENEFITS = [
  "Perfil profesional verificable",
  "Experiencia en oportunidades reales",
  "Certificaciones digitales",
  "Conexión directa con organizaciones",
];

const REGISTER_OPTIONS = [
  {
    role: "student" as const,
    icon: User,
    label: "Soy estudiante",
    description: "Quiero construir experiencia y un perfil profesional.",
    color: "#2563EB",
    background: "#EFF6FF",
  },
  {
    role: "org" as const,
    icon: Building2,
    label: "Soy organización",
    description: "Quiero conectar con talento para mis proyectos.",
    color: "#10B981",
    background: "#D1FAE5",
  },
];

function getErrorMessage(error: unknown) {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }

  return "Ocurrió un problema. Inténtalo nuevamente.";
}

function isRoleRegistrationAllowed(
  settings: PlatformSettings | null,
  role: RegisterRole
) {
  if (!settings || settings.maintenance_mode) {
    return false;
  }

  return role === "student"
    ? settings.allow_student_registration
    : settings.allow_org_registration;
}

export function AuthPage() {
  const { login, register, navigate } = useApp();

  const [tab, setTab] = useState<AuthTab>("login");
  const [registerStep, setRegisterStep] = useState<RegisterStep>("choose");
  const [registerRole, setRegisterRole] =
    useState<RegisterRole>("student");

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] =
    useState<Partial<Record<keyof FormState, string>>>({});

  const [registrationResult, setRegistrationResult] =
    useState<RegisterResult | null>(null);

  const [platformSettings, setPlatformSettings] =
    useState<PlatformSettings | null>(null);

  const [settingsLoading, setSettingsLoading] = useState(true);
  const [settingsError, setSettingsError] = useState("");

  useEffect(() => {
    let active = true;

    const loadSettings = async () => {
      try {
        const settings = await getPlatformSettings();

        if (active) {
          setPlatformSettings(settings);
        }
      } catch {
        if (active) {
          setSettingsError(
            "No se pudo verificar si el registro está disponible."
          );
        }
      } finally {
        if (active) {
          setSettingsLoading(false);
        }
      }
    };

    void loadSettings();

    return () => {
      active = false;
    };
  }, []);

  const updateField = (field: keyof FormState, value: string) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setErrors((current) => ({
      ...current,
      [field]: "",
    }));
  };

  const changeTab = (nextTab: AuthTab) => {
    setTab(nextTab);
    setRegisterStep("choose");
    setRegistrationResult(null);
    setLoginError("");
    setErrors({});
  };

  const validateLogin = () => {
    if (!loginEmail.trim()) {
      setLoginError("Ingresa tu correo electrónico.");
      return false;
    }

    if (!loginPassword.trim()) {
      setLoginError("Ingresa tu contraseña.");
      return false;
    }

    return true;
  };

  const validateRegister = () => {
    const newErrors: Partial<Record<keyof FormState, string>> = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (registerRole === "student" && !form.name.trim()) {
      newErrors.name = "Ingresa tu nombre completo.";
    }

    if (registerRole === "org" && !form.orgName.trim()) {
      newErrors.orgName = "Ingresa el nombre de la organización.";
    }

    if (!emailRegex.test(form.email.trim())) {
      newErrors.email = "Ingresa un correo válido.";
    }

    if (form.password.length < 8) {
      newErrors.password = "La contraseña debe tener mínimo 8 caracteres.";
    }

    if (form.password !== form.confirm) {
      newErrors.confirm = "Las contraseñas no coinciden.";
    }

    if (registerRole === "student") {
      if (!form.career.trim()) {
        newErrors.career = "Ingresa tu carrera o especialidad.";
      }

      if (!form.university.trim()) {
        newErrors.university = "Ingresa tu universidad o instituto.";
      }
    }

    if (registerRole === "org" && !form.responsible.trim()) {
      newErrors.responsible = "Ingresa la persona responsable.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validateLogin()) return;

    setLoading(true);
    setLoginError("");

    try {
      await login(loginEmail, loginPassword);
      navigate("landing");
    } catch (error) {
      setLoginError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!validateRegister()) return;

    setLoading(true);

    try {
      const currentSettings = await getPlatformSettings();

      setPlatformSettings(currentSettings);

      const blockMessage = getRegistrationBlockMessage(
        currentSettings,
        registerRole
      );

      if (blockMessage) {
        throw new Error(blockMessage);
      }

      const result = await register({
        role: registerRole,
        name: registerRole === "student" ? form.name : form.orgName,
        email: form.email,
        password: form.password,
        career: form.career,
        university: form.university,
        orgType: form.orgType,
        responsible: form.responsible,
        description: form.description,
      });

      setRegistrationResult(result);
    } catch (error) {
      setErrors({
        email: getErrorMessage(error),
      });
    } finally {
      setLoading(false);
    }
  };

  const continueAfterRegister = () => {
    if (!registrationResult) return;

    navigate("landing");
  };

  const selectRole = (role: RegisterRole) => {
    if (!isRoleRegistrationAllowed(platformSettings, role)) {
      return;
    }

    setRegisterRole(role);
    setRegisterStep("form");
    setErrors({});
  };

  return (
    <div className="flex min-h-screen">
      <AuthSidePanel onNavigate={navigate} />

      <main className="flex flex-1 items-start justify-center overflow-y-auto bg-[#F8FAFC] p-6 lg:p-12">
        <div className="w-full max-w-md py-8">
          <MobileBrand onNavigate={navigate} />

          <div className="mb-8 flex gap-1 rounded-2xl border border-slate-100 bg-white p-1.5 shadow-sm">
            {(["login", "register"] as AuthTab[]).map((item) => (
              <button
                type="button"
                key={item}
                onClick={() => changeTab(item)}
                className={`flex-1 rounded-xl py-2.5 text-sm font-bold transition-all ${
                  tab === item
                    ? "bg-[#2563EB] text-white shadow-md"
                    : "text-slate-500 hover:text-[#0F172A]"
                }`}
              >
                {item === "login" ? "Iniciar sesión" : "Crear cuenta"}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {tab === "login" ? (
              <LoginForm
                email={loginEmail}
                password={loginPassword}
                showPassword={showPassword}
                loading={loading}
                error={loginError}
                onEmailChange={(value) => {
                  setLoginEmail(value);
                  setLoginError("");
                }}
                onPasswordChange={(value) => {
                  setLoginPassword(value);
                  setLoginError("");
                }}
                onTogglePassword={() => setShowPassword((value) => !value)}
                onSubmit={handleLogin}
              />
            ) : (
              <RegisterPanel
                step={registerStep}
                role={registerRole}
                form={form}
                errors={errors}
                loading={loading}
                showPassword={showPassword}
                result={registrationResult}
                settings={platformSettings}
                settingsLoading={settingsLoading}
                settingsError={settingsError}
                onRoleSelect={selectRole}
                onBack={() => setRegisterStep("choose")}
                onFieldChange={updateField}
                onTogglePassword={() => setShowPassword((value) => !value)}
                onSubmit={handleRegister}
                onContinue={continueAfterRegister}
              />
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

function AuthSidePanel({
  onNavigate,
}: {
  onNavigate: (page: string) => void;
}) {
  return (
    <aside className="relative hidden w-5/12 flex-col justify-between overflow-hidden bg-gradient-to-br from-[#1D4ED8] via-[#2563EB] to-[#10B981] p-12 lg:flex">
      <div className="absolute inset-0 bg-[radial-gradient(circle,rgba(255,255,255,0.65)_1px,transparent_1px)] bg-[length:32px_32px] opacity-10" />

      <motion.div
        animate={{ y: [0, -18, 0], rotate: [0, 5, 0] }}
        transition={{ duration: 6, repeat: Infinity }}
        className="absolute right-12 top-20 h-20 w-20 rounded-3xl bg-white/10"
      />

      <div className="relative">
        <button
          type="button"
          onClick={() => onNavigate("landing")}
          className="mb-16 flex items-center gap-2"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/20">
            <Zap className="h-4 w-4 text-white" fill="white" />
          </div>

          <span className="text-xl font-extrabold text-white">
            TALENT<span className="text-emerald-200">ON</span>
          </span>
        </button>
      </div>

      <div className="relative flex flex-1 flex-col justify-center">
        <h2 className="mb-4 text-4xl font-extrabold leading-tight text-white">
          Activa tu talento con TALENTON
        </h2>

        <p className="mb-8 text-base leading-7 text-white/80">
          Crea tu perfil, conecta con oportunidades y empieza a construir
          experiencia real.
        </p>

        <div className="space-y-3">
          {AUTH_BENEFITS.map((benefit) => (
            <div key={benefit} className="flex items-center gap-3">
              <CheckCircle className="h-4 w-4 shrink-0 text-emerald-200" />
              <span className="text-sm text-white/85">{benefit}</span>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}

function MobileBrand({ onNavigate }: { onNavigate: (page: string) => void }) {
  return (
    <button
      type="button"
      onClick={() => onNavigate("landing")}
      className="mb-8 flex items-center gap-2 lg:hidden"
    >
      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563EB]">
        <Zap className="h-4 w-4 text-white" fill="white" />
      </div>

      <span className="text-xl font-extrabold text-[#0F172A]">
        TALENT<span className="text-[#10B981]">ON</span>
      </span>
    </button>
  );
}

function LoginForm({
  email,
  password,
  showPassword,
  loading,
  error,
  onEmailChange,
  onPasswordChange,
  onTogglePassword,
  onSubmit,
}: {
  email: string;
  password: string;
  showPassword: boolean;
  loading: boolean;
  error: string;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onTogglePassword: () => void;
  onSubmit: () => void;
}) {
  return (
    <motion.div
      key="login"
      initial={{ opacity: 0, x: -18 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 18 }}
      transition={{ duration: 0.2 }}
      className="space-y-4"
    >
      <Field
        label="Correo electrónico"
        value={email}
        onChange={onEmailChange}
        type="email"
        placeholder="correo@email.com"
      />

      <PasswordField
        label="Contraseña"
        value={password}
        onChange={onPasswordChange}
        show={showPassword}
        onToggle={onTogglePassword}
      />

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3">
          <AlertCircle className="h-4 w-4 shrink-0 text-red-500" />
          <span className="text-sm text-red-600">{error}</span>
        </div>
      )}

      <button
        type="button"
        onClick={onSubmit}
        disabled={loading}
        className="w-full rounded-xl bg-[#2563EB] py-4 font-extrabold text-white transition-all hover:-translate-y-0.5 hover:bg-[#1D4ED8] hover:shadow-lg disabled:opacity-70"
      >
        {loading ? "Iniciando sesión..." : "Iniciar sesión"}
      </button>
    </motion.div>
  );
}

function RegisterPanel({
  step,
  role,
  form,
  errors,
  loading,
  showPassword,
  result,
  settings,
  settingsLoading,
  settingsError,
  onRoleSelect,
  onBack,
  onFieldChange,
  onTogglePassword,
  onSubmit,
  onContinue,
}: {
  step: RegisterStep;
  role: RegisterRole;
  form: FormState;
  errors: Partial<Record<keyof FormState, string>>;
  loading: boolean;
  showPassword: boolean;
  result: RegisterResult | null;
  settings: PlatformSettings | null;
  settingsLoading: boolean;
  settingsError: string;
  onRoleSelect: (role: RegisterRole) => void;
  onBack: () => void;
  onFieldChange: (field: keyof FormState, value: string) => void;
  onTogglePassword: () => void;
  onSubmit: () => void;
  onContinue: () => void;
}) {
  if (settingsLoading) {
    return (
      <div className="flex min-h-[260px] items-center justify-center">
        <LoaderCircle className="h-7 w-7 animate-spin text-[#2563EB]" />
      </div>
    );
  }

  if (settingsError) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-center">
        <AlertCircle className="mx-auto mb-3 h-8 w-8 text-red-500" />
        <h3 className="font-extrabold text-red-700">
          Registro no disponible
        </h3>
        <p className="mt-2 text-sm leading-6 text-red-600">
          {settingsError}
        </p>
      </div>
    );
  }

  if (settings?.maintenance_mode) {
    return <MaintenanceNotice />;
  }

  if (
    settings &&
    !settings.allow_student_registration &&
    !settings.allow_org_registration
  ) {
    return <RegistrationClosedNotice />;
  }

  return (
    <motion.div
      key="register"
      initial={{ opacity: 0, x: 18 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -18 }}
      transition={{ duration: 0.2 }}
    >
      <AnimatePresence mode="wait">
        {result ? (
          <RegisterSuccess result={result} onContinue={onContinue} />
        ) : step === "choose" ? (
          <RoleSelection
            settings={settings}
            onRoleSelect={onRoleSelect}
          />
        ) : (
          <RegisterForm
            role={role}
            form={form}
            errors={errors}
            loading={loading}
            showPassword={showPassword}
            allowed={isRoleRegistrationAllowed(settings, role)}
            blockMessage={
              settings
                ? getRegistrationBlockMessage(settings, role)
                : "Registro no disponible."
            }
            onBack={onBack}
            onFieldChange={onFieldChange}
            onTogglePassword={onTogglePassword}
            onSubmit={onSubmit}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function MaintenanceNotice() {
  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center">
      <ShieldAlert className="mx-auto mb-3 h-9 w-9 text-amber-500" />

      <h3 className="text-lg font-extrabold text-amber-900">
        TALENTON está en mantenimiento
      </h3>

      <p className="mt-2 text-sm leading-6 text-amber-700">
        El registro de nuevas cuentas está temporalmente deshabilitado.
      </p>
    </div>
  );
}

function RegistrationClosedNotice() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center">
      <ShieldAlert className="mx-auto mb-3 h-9 w-9 text-slate-500" />

      <h3 className="text-lg font-extrabold text-[#0F172A]">
        Registro temporalmente cerrado
      </h3>

      <p className="mt-2 text-sm leading-6 text-slate-500">
        En este momento no se están aceptando nuevas cuentas.
      </p>
    </div>
  );
}

function RoleSelection({
  settings,
  onRoleSelect,
}: {
  settings: PlatformSettings | null;
  onRoleSelect: (role: RegisterRole) => void;
}) {
  return (
    <motion.div
      key="choose"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <h3 className="mb-2 text-xl font-extrabold text-[#0F172A]">
        ¿Cómo quieres usar TALENTON?
      </h3>

      <p className="mb-6 text-sm text-slate-500">
        Elige el tipo de cuenta que mejor te representa.
      </p>

      <div className="grid grid-cols-2 gap-4">
        {REGISTER_OPTIONS.map((option) => {
          const Icon = option.icon;
          const allowed = isRoleRegistrationAllowed(settings, option.role);

          return (
            <button
              type="button"
              key={option.role}
              disabled={!allowed}
              onClick={() => onRoleSelect(option.role)}
              className={`group rounded-2xl border-2 p-5 text-left transition-all ${
                allowed
                  ? "hover:-translate-y-1 hover:shadow-lg"
                  : "cursor-not-allowed border-slate-200 opacity-50"
              }`}
              style={{
                borderColor: allowed ? option.color : undefined,
              }}
            >
              <div
                className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl transition-transform group-hover:scale-110"
                style={{ backgroundColor: option.background }}
              >
                <Icon className="h-5 w-5" style={{ color: option.color }} />
              </div>

              <p className="mb-1 text-sm font-bold text-[#0F172A]">
                {option.label}
              </p>

              <p className="text-xs leading-5 text-slate-500">
                {allowed
                  ? option.description
                  : "Registro no disponible temporalmente."}
              </p>
            </button>
          );
        })}
      </div>

      <p className="mt-6 text-center text-xs text-slate-400">
        El registro como administrador no está disponible públicamente.
      </p>
    </motion.div>
  );
}

function RegisterForm({
  role,
  form,
  errors,
  loading,
  showPassword,
  allowed,
  blockMessage,
  onBack,
  onFieldChange,
  onTogglePassword,
  onSubmit,
}: {
  role: RegisterRole;
  form: FormState;
  errors: Partial<Record<keyof FormState, string>>;
  loading: boolean;
  showPassword: boolean;
  allowed: boolean;
  blockMessage: string;
  onBack: () => void;
  onFieldChange: (field: keyof FormState, value: string) => void;
  onTogglePassword: () => void;
  onSubmit: () => void;
}) {
  const isStudent = role === "student";

  return (
    <motion.div
      key="form"
      initial={{ opacity: 0, x: 18 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0 }}
    >
      <button
        type="button"
        onClick={onBack}
        className="mb-5 flex items-center gap-1 text-sm text-slate-500 transition-colors hover:text-[#0F172A]"
      >
        <ArrowLeft className="h-4 w-4" />
        Cambiar tipo de cuenta
      </button>

      {!allowed && (
        <div className="mb-5 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {blockMessage}
        </div>
      )}

      <div className="mb-5 flex items-center gap-2">
        <div
          className={`flex h-7 w-7 items-center justify-center rounded-lg ${
            isStudent ? "bg-blue-50" : "bg-emerald-100"
          }`}
        >
          {isStudent ? (
            <User className="h-3.5 w-3.5 text-[#2563EB]" />
          ) : (
            <Building2 className="h-3.5 w-3.5 text-[#10B981]" />
          )}
        </div>

        <span className="text-sm font-bold text-[#0F172A]">
          {isStudent ? "Registro como estudiante" : "Registro como organización"}
        </span>
      </div>

      <div className="space-y-3">
        {isStudent ? (
          <>
            <Field
              label="Nombre completo *"
              value={form.name}
              onChange={(value) => onFieldChange("name", value)}
              placeholder="Tu nombre completo"
              error={errors.name}
            />

            <Field
              label="Correo electrónico *"
              value={form.email}
              onChange={(value) => onFieldChange("email", value)}
              type="email"
              placeholder="correo@email.com"
              error={errors.email}
            />

            <PasswordField
              label="Contraseña *"
              value={form.password}
              onChange={(value) => onFieldChange("password", value)}
              show={showPassword}
              onToggle={onTogglePassword}
              error={errors.password}
              hint="Mínimo 8 caracteres"
            />

            <Field
              label="Confirmar contraseña *"
              value={form.confirm}
              onChange={(value) => onFieldChange("confirm", value)}
              type="password"
              placeholder="••••••••"
              error={errors.confirm}
            />

            <Field
              label="Carrera o especialidad *"
              value={form.career}
              onChange={(value) => onFieldChange("career", value)}
              placeholder="Ingeniería de Sistemas"
              error={errors.career}
              icon={GraduationCap}
            />

            <Field
              label="Universidad o instituto *"
              value={form.university}
              onChange={(value) => onFieldChange("university", value)}
              placeholder="Universidad de Ciencias y Humanidades"
              error={errors.university}
            />
          </>
        ) : (
          <>
            <Field
              label="Nombre de la organización *"
              value={form.orgName}
              onChange={(value) => onFieldChange("orgName", value)}
              placeholder="Nombre de tu organización"
              error={errors.orgName}
              icon={Building2}
            />

            <SelectField
              label="Tipo de organización"
              value={form.orgType}
              onChange={(value) => onFieldChange("orgType", value)}
              options={[
                "ONG",
                "Empresa",
                "Startup",
                "Emprendimiento",
                "Comunidad",
                "Organización estudiantil",
                "Proyecto social",
              ]}
            />

            <Field
              label="Correo institucional *"
              value={form.email}
              onChange={(value) => onFieldChange("email", value)}
              type="email"
              placeholder="contacto@organizacion.pe"
              error={errors.email}
            />

            <Field
              label="Persona responsable *"
              value={form.responsible}
              onChange={(value) => onFieldChange("responsible", value)}
              placeholder="Persona responsable"
              error={errors.responsible}
            />

            <TextAreaField
              label="Descripción de la organización"
              value={form.description}
              onChange={(value) => onFieldChange("description", value)}
              placeholder="Describe brevemente qué hace tu organización."
            />

            <PasswordField
              label="Contraseña *"
              value={form.password}
              onChange={(value) => onFieldChange("password", value)}
              show={showPassword}
              onToggle={onTogglePassword}
              error={errors.password}
              hint="Mínimo 8 caracteres"
            />

            <Field
              label="Confirmar contraseña *"
              value={form.confirm}
              onChange={(value) => onFieldChange("confirm", value)}
              type="password"
              placeholder="••••••••"
              error={errors.confirm}
            />
          </>
        )}

        <button
          type="button"
          onClick={onSubmit}
          disabled={loading || !allowed}
          className={`mt-2 w-full rounded-xl py-4 font-extrabold text-white transition-all hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50 ${
            isStudent
              ? "bg-gradient-to-r from-[#2563EB] to-[#7C3AED]"
              : "bg-gradient-to-r from-[#10B981] to-[#059669]"
          }`}
        >
          {loading ? "Creando cuenta..." : "Crear mi cuenta"}
        </button>

        {!isStudent && (
          <p className="text-center text-xs leading-5 text-slate-500">
            Tu organización quedará pendiente de validación antes de publicar
            oportunidades.
          </p>
        )}
      </div>
    </motion.div>
  );
}

function RegisterSuccess({
  result,
  onContinue,
}: {
  result: RegisterResult;
  onContinue: () => void;
}) {
  const confirmationRequired = result.requiresEmailConfirmation;

  return (
    <motion.div
      key="success"
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      className="py-10 text-center"
    >
      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
        <CheckCircle className="h-8 w-8 text-[#10B981]" />
      </div>

      <h3 className="mb-2 text-xl font-extrabold text-[#0F172A]">
        {confirmationRequired ? "Revisa tu correo" : "¡Cuenta creada!"}
      </h3>

      <p className="mx-auto max-w-sm leading-7 text-slate-500">
        {confirmationRequired
          ? "Te enviamos un correo de confirmación. Activa tu cuenta desde ese mensaje para continuar."
          : result.role === "student"
            ? "Tu perfil ya está listo para explorar oportunidades."
            : "Tu organización fue registrada y quedará pendiente de validación."}
      </p>

      <button
        type="button"
        onClick={onContinue}
        className="mt-6 rounded-xl bg-[#2563EB] px-6 py-3 font-bold text-white transition-colors hover:bg-[#1D4ED8]"
      >
        {confirmationRequired ? "Volver al inicio" : "Continuar"}
      </button>
    </motion.div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  error = "",
  icon: Icon,
}: FieldProps) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-bold text-[#0F172A]">
        {label}
      </label>

      <div className="relative">
        <input
          type={type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className={`w-full rounded-xl border bg-white px-4 py-3 outline-none transition-all ${
            Icon ? "pl-11" : ""
          } ${
            error
              ? "border-red-400 focus:ring-2 focus:ring-red-400/20"
              : "border-slate-200 focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/20"
          }`}
        />

        {Icon && (
          <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        )}
      </div>

      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}

function TextAreaField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-bold text-[#0F172A]">
        {label}
      </label>

      <textarea
        rows={3}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none transition-all focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/20"
      />
    </div>
  );
}

function PasswordField({
  label,
  value,
  onChange,
  show,
  onToggle,
  error = "",
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  show: boolean;
  onToggle: () => void;
  error?: string;
  hint?: string;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-bold text-[#0F172A]">
        {label}
      </label>

      <div className="relative">
        <input
          type={show ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="••••••••"
          className={`w-full rounded-xl border bg-white px-4 py-3 pr-12 outline-none transition-all ${
            error
              ? "border-red-400 focus:ring-2 focus:ring-red-400/20"
              : "border-slate-200 focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/20"
          }`}
        />

        <button
          type="button"
          onClick={onToggle}
          aria-label="Mostrar u ocultar contraseña"
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
        >
          {show ? (
            <EyeOff className="h-4 w-4" />
          ) : (
            <Eye className="h-4 w-4" />
          )}
        </button>
      </div>

      {error ? (
        <p className="mt-1 text-xs text-red-500">{error}</p>
      ) : (
        hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>
      )}
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-bold text-[#0F172A]">
        {label}
      </label>

      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-[#0F172A] outline-none transition-all focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/20"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}
