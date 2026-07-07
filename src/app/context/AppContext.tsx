import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { User as SupabaseUser } from "@supabase/supabase-js";
import { toast } from "sonner";
import { supabase } from "../lib/supabase";

export type UserRole = "student" | "org" | "admin";
export type OrgStatus = "pending" | "approved" | "rejected";
export type OppStatus =
  | "draft"
  | "pending"
  | "published"
  | "rejected"
  | "closed"
  | "finished";
export type AppStatus = "reviewing" | "accepted" | "rejected" | "finished";

export interface AppUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  career?: string;
  university?: string;
  orgStatus?: OrgStatus;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  role: "student" | "org";
  career?: string;
  university?: string;
  orgType?: string;
  responsible?: string;
  description?: string;
}

export interface RegisterResult {
  role: "student" | "org";
  requiresEmailConfirmation: boolean;
}

export interface Opportunity {
  id: string;
  title: string;
  org: string;
  type: string;
  category: string;
  modality: string;
  area: string;
  skills: string[];
  duration: string;
  vacancies: number;
  benefit: string;
  status: OppStatus;
  description: string;
  objective: string;
  activities: string[];
  deadline: string;
  hours: number;
  difficulty: string;
  color: string;
  bgColor: string;
}

export interface Application {
  id: string;
  studentId: string;
  opportunityId: string;
  opportunityTitle: string;
  orgName: string;
  date: string;
  status: AppStatus;
  message: string;
}

export interface Applicant {
  id: string;
  applicationId: string;
  opportunityId: string;
  opportunityTitle: string;
  name: string;
  career: string;
  university: string;
  skills: string[];
  availability: string;
  talentScore: number;
  impactScore: number;
  message: string;
  status: AppStatus;
}

export interface OrgRecord {
  id: string;
  ownerId: string;
  name: string;
  type: string;
  email: string;
  responsible: string;
  status: OrgStatus;
  registeredDate: string;
  description: string;
}

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: "active" | "pending" | "suspended";
  registeredDate: string;
}

export interface Notif {
  id: string;
  text: string;
  read: boolean;
  date: string;
}

interface AppContextType {
  user: AppUser | null;
  authLoading: boolean;

  login: (email: string, password: string) => Promise<UserRole>;
  logout: () => Promise<void>;
  register: (data: RegisterData) => Promise<RegisterResult>;

  opportunities: Opportunity[];
  applications: Application[];
  applicants: Applicant[];
  orgRecords: OrgRecord[];
  userRecords: UserRecord[];
  notifications: Notif[];
  unreadCount: number;

  addApplication: (
    opportunity: Opportunity,
    message: string
  ) => Promise<boolean>;
  hasApplied: (opportunityId: string) => boolean;

  addOpportunity: (data: Partial<Opportunity>) => Promise<boolean>;
  approveOpportunity: (id: string) => Promise<void>;
  rejectOpportunity: (id: string) => Promise<void>;

  approveOrg: (id: string) => Promise<void>;
  rejectOrg: (id: string) => Promise<void>;

  acceptApplicant: (id: string) => Promise<void>;
  rejectApplicant: (id: string) => Promise<void>;

  suspendUser: (id: string) => Promise<void>;
  activateUser: (id: string) => Promise<void>;

  markAllRead: () => Promise<void>;

  showAuthGuard: boolean;
  setShowAuthGuard: (value: boolean) => void;

  currentPage: string;
  prevPage: string;
  navigate: (page: string) => void;
}

interface ProfileRow {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  status: "active" | "suspended";
  career: string | null;
  university: string | null;
  created_at: string;
}

interface OrganizationRow {
  id: string;
  owner_id: string;
  name: string;
  organization_type: string;
  responsible_name: string;
  description: string;
  status: OrgStatus;
  created_at: string;
}

interface OpportunityRow {
  id: string;
  title: string;
  category: string;
  opportunity_type: string;
  modality: string;
  area: string;
  skills: string[];
  duration: string;
  vacancies: number;
  benefit: string;
  status: OppStatus;
  description: string;
  objective: string;
  activities: string[];
  deadline: string | null;
  hours: number;
  difficulty: string;
  color: string;
  bg_color: string;
  organizations?: unknown;
}

interface ApplicationRow {
  id: string;
  student_id: string;
  opportunity_id: string;
  student_name: string;
  student_career: string | null;
  student_university: string | null;
  student_skills: string[];
  talent_score: number;
  impact_score: number;
  message: string;
  motivation: string | null;
  availability: string | null;
  status: AppStatus;
  created_at: string;
  opportunities?: unknown;
}

interface NotificationRow {
  id: string;
  text: string;
  is_read: boolean;
  created_at: string;
}

const AppContext = createContext<AppContextType | null>(null);

const AREA_COLORS: Record<string, { color: string; bgColor: string }> = {
  Tecnología: { color: "#2563EB", bgColor: "#EFF6FF" },
  Marketing: { color: "#F59E0B", bgColor: "#FEF3C7" },
  Diseño: { color: "#10B981", bgColor: "#D1FAE5" },
  Educación: { color: "#8B5CF6", bgColor: "#EDE9FE" },
  Comunicación: { color: "#EC4899", bgColor: "#FCE7F3" },
};

function sleep(milliseconds: number) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

function readPageFromHash() {
  if (typeof window === "undefined") return "";

  const rawPage = window.location.hash.replace(/^#\/?/, "").trim();

  if (!rawPage) return "";

  try {
    return decodeURIComponent(rawPage);
  } catch {
    return "";
  }
}

function getInitialPage() {
  return readPageFromHash() || "landing";
}

function getDashboardPage(role: UserRole) {
  if (role === "student") return "dashboard-talento";
  if (role === "org") return "dashboard-org";

  return "admin-dashboard";
}

function writePageToHistory(page: string, replace = false) {
  if (typeof window === "undefined") return;

  const nextHash = `#/${encodeURIComponent(page)}`;

  if (window.location.hash === nextHash) return;

  if (replace) {
    window.history.replaceState({ talentonPage: page }, "", nextHash);
    return;
  }

  window.history.pushState({ talentonPage: page }, "", nextHash);
}

function one<T>(value: unknown): T | null {
  if (Array.isArray(value)) {
    return (value[0] as T | undefined) || null;
  }

  return (value as T | null) || null;
}

function formatDate(value?: string | null) {
  if (!value) return "—";

  return new Intl.DateTimeFormat("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function formatNotificationDate(value: string) {
  const createdDate = new Date(value);
  const today = new Date();

  const isToday =
    createdDate.getDate() === today.getDate() &&
    createdDate.getMonth() === today.getMonth() &&
    createdDate.getFullYear() === today.getFullYear();

  if (isToday) return "Hoy";

  return new Intl.DateTimeFormat("es-PE", {
    day: "2-digit",
    month: "short",
  }).format(createdDate);
}

function getCategoryFromType(type: string) {
  const categories: Record<string, string> = {
    Voluntariado: "Voluntariados",
    Micropráctica: "Microprácticas",
    Reto: "Retos",
    Colaboración: "Colaboraciones",
    Proyecto: "Proyectos",
  };

  return categories[type] || "Otros";
}

function getColorsByArea(area: string) {
  return (
    AREA_COLORS[area] || {
      color: "#2563EB",
      bgColor: "#EFF6FF",
    }
  );
}

function extractApplicationPart(message: string, label: string) {
  const line = message
    .split("\n")
    .find((item) => item.trim().startsWith(`${label}:`));

  return line?.replace(`${label}:`, "").trim() || "";
}

function getPlainMessage(message: string) {
  return extractApplicationPart(message, "Mensaje") || message.trim();
}

function mapOpportunity(row: OpportunityRow): Opportunity {
  const organization = one<{ name?: string }>(row.organizations);

  return {
    id: row.id,
    title: row.title,
    org: organization?.name || "Organización",
    type: row.opportunity_type,
    category: row.category,
    modality: row.modality,
    area: row.area,
    skills: row.skills || [],
    duration: row.duration,
    vacancies: row.vacancies,
    benefit: row.benefit,
    status: row.status,
    description: row.description,
    objective: row.objective,
    activities: row.activities || [],
    deadline: row.deadline || "",
    hours: row.hours,
    difficulty: row.difficulty,
    color: row.color,
    bgColor: row.bg_color,
  };
}

function mapApplication(row: ApplicationRow): Application {
  const opportunity = one<{
    title?: string;
    organizations?: unknown;
  }>(row.opportunities);

  const organization = one<{ name?: string }>(opportunity?.organizations);

  return {
    id: row.id,
    studentId: row.student_id,
    opportunityId: row.opportunity_id,
    opportunityTitle: opportunity?.title || "Oportunidad",
    orgName: organization?.name || "Organización",
    date: formatDate(row.created_at),
    status: row.status,
    message: row.message,
  };
}

function mapApplicant(row: ApplicationRow): Applicant {
  const opportunity = one<{ title?: string }>(row.opportunities);

  return {
    id: row.id,
    applicationId: row.id,
    opportunityId: row.opportunity_id,
    opportunityTitle: opportunity?.title || "Oportunidad",
    name: row.student_name,
    career: row.student_career || "No especificado",
    university: row.student_university || "No especificado",
    skills: row.student_skills || [],
    availability: row.availability || "Por confirmar",
    talentScore: row.talent_score,
    impactScore: row.impact_score,
    message: row.message,
    status: row.status,
  };
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [orgRecords, setOrgRecords] = useState<OrgRecord[]>([]);
  const [userRecords, setUserRecords] = useState<UserRecord[]>([]);
  const [notifications, setNotifications] = useState<Notif[]>([]);

  const [currentPage, setCurrentPage] = useState<string>(() =>
    getInitialPage()
  );

  const [prevPage, setPrevPage] = useState<string>(() => getInitialPage());

  const [showAuthGuard, setShowAuthGuard] = useState(false);

  const navigate = useCallback((page: string) => {
    setCurrentPage((actualPage) => {
      if (actualPage !== page) {
        setPrevPage(actualPage);
      }

      return page;
    });

    writePageToHistory(page);

    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const loadPublicOpportunities = useCallback(async () => {
    const { data, error } = await supabase
      .from("opportunities")
      .select(
        "id, title, category, opportunity_type, modality, area, skills, duration, vacancies, benefit, status, description, objective, activities, deadline, hours, difficulty, color, bg_color, organizations(name)"
      )
      .eq("status", "published")
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
      setOpportunities([]);
      return;
    }

    setOpportunities(
      ((data || []) as unknown as OpportunityRow[]).map(mapOpportunity)
    );
  }, []);

  const getProfileWithRetry = useCallback(async (userId: string) => {
    for (let attempt = 0; attempt < 4; attempt += 1) {
      const { data, error } = await supabase
        .from("profiles")
        .select(
          "id, full_name, email, role, status, career, university, created_at"
        )
        .eq("id", userId)
        .maybeSingle();

      if (!error && data) {
        return data as ProfileRow;
      }

      await sleep(350);
    }

    return null;
  }, []);

  const loadPrivateData = useCallback(async () => {
    const [
      opportunitiesResponse,
      applicationsResponse,
      organizationsResponse,
      profilesResponse,
      notificationsResponse,
    ] = await Promise.all([
      supabase
        .from("opportunities")
        .select(
          "id, title, category, opportunity_type, modality, area, skills, duration, vacancies, benefit, status, description, objective, activities, deadline, hours, difficulty, color, bg_color, organizations(name)"
        )
        .order("created_at", { ascending: false }),

      supabase
        .from("applications")
        .select(
          "id, student_id, opportunity_id, student_name, student_career, student_university, student_skills, talent_score, impact_score, message, motivation, availability, status, created_at, opportunities(title, organizations(name))"
        )
        .order("created_at", { ascending: false }),

      supabase
        .from("organizations")
        .select(
          "id, owner_id, name, organization_type, responsible_name, description, status, created_at"
        )
        .order("created_at", { ascending: false }),

      supabase
        .from("profiles")
        .select("id, full_name, email, role, status, career, university, created_at")
        .order("created_at", { ascending: false }),

      supabase
        .from("notifications")
        .select("id, text, is_read, created_at")
        .order("created_at", { ascending: false }),
    ]);

    if (opportunitiesResponse.error) console.error(opportunitiesResponse.error);
    if (applicationsResponse.error) console.error(applicationsResponse.error);
    if (organizationsResponse.error) console.error(organizationsResponse.error);
    if (profilesResponse.error) console.error(profilesResponse.error);
    if (notificationsResponse.error) console.error(notificationsResponse.error);

    const opportunityRows =
      (opportunitiesResponse.data || []) as unknown as OpportunityRow[];

    const applicationRows =
      (applicationsResponse.data || []) as unknown as ApplicationRow[];

    const organizationRows =
      (organizationsResponse.data || []) as unknown as OrganizationRow[];

    const profileRows =
      (profilesResponse.data || []) as unknown as ProfileRow[];

    const notificationRows =
      (notificationsResponse.data || []) as unknown as NotificationRow[];

    const organizationByOwner = new Map(
      organizationRows.map((organization) => [
        organization.owner_id,
        organization,
      ])
    );

    const profileById = new Map(
      profileRows.map((profile) => [profile.id, profile])
    );

    setOpportunities(opportunityRows.map(mapOpportunity));
    setApplications(applicationRows.map(mapApplication));
    setApplicants(applicationRows.map(mapApplicant));

    setOrgRecords(
      organizationRows.map((organization) => ({
        id: organization.id,
        ownerId: organization.owner_id,
        name: organization.name,
        type: organization.organization_type,
        email: profileById.get(organization.owner_id)?.email || "",
        responsible: organization.responsible_name,
        status: organization.status,
        registeredDate: formatDate(organization.created_at),
        description: organization.description,
      }))
    );

    setUserRecords(
      profileRows.map((profile) => {
        const organization = organizationByOwner.get(profile.id);

        const accountStatus =
          profile.status === "suspended"
            ? "suspended"
            : profile.role === "org" && organization?.status === "pending"
              ? "pending"
              : "active";

        return {
          id: profile.id,
          name: profile.full_name,
          email: profile.email,
          role: profile.role,
          status: accountStatus,
          registeredDate: formatDate(profile.created_at),
        };
      })
    );

    setNotifications(
      notificationRows.map((notification) => ({
        id: notification.id,
        text: notification.text,
        read: notification.is_read,
        date: formatNotificationDate(notification.created_at),
      }))
    );
  }, []);

  const hydrateUser = useCallback(
    async (authUser: SupabaseUser | null) => {
      if (!authUser) {
        setUser(null);
        setApplications([]);
        setApplicants([]);
        setOrgRecords([]);
        setUserRecords([]);
        setNotifications([]);
        await loadPublicOpportunities();
        return null;
      }

      const profile = await getProfileWithRetry(authUser.id);

      if (!profile) {
        setUser(null);
        return null;
      }

      if (profile.status === "suspended") {
        await supabase.auth.signOut();
        toast.error("Esta cuenta está suspendida.");
        return null;
      }

      let orgStatus: OrgStatus | undefined;

      if (profile.role === "org") {
        const { data: organization } = await supabase
          .from("organizations")
          .select("status")
          .eq("owner_id", authUser.id)
          .maybeSingle();

        orgStatus = organization?.status as OrgStatus | undefined;
      }

      const appUser: AppUser = {
        id: profile.id,
        name: profile.full_name,
        email: profile.email,
        role: profile.role,
        career: profile.career || undefined,
        university: profile.university || undefined,
        orgStatus,
      };

      setUser(appUser);
      await loadPrivateData();

      return appUser;
    },
    [getProfileWithRetry, loadPrivateData, loadPublicOpportunities]
  );

  const refreshData = useCallback(async () => {
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser();

    await hydrateUser(authUser);
  }, [hydrateUser]);

  useEffect(() => {
    const syncPageWithBrowser = () => {
      const nextPage = getInitialPage();

      setCurrentPage((actualPage) => {
        if (actualPage === nextPage) {
          return actualPage;
        }

        setPrevPage(actualPage);
        return nextPage;
      });

      window.scrollTo({ top: 0, behavior: "auto" });
    };

    window.addEventListener("popstate", syncPageWithBrowser);
    window.addEventListener("hashchange", syncPageWithBrowser);

    return () => {
      window.removeEventListener("popstate", syncPageWithBrowser);
      window.removeEventListener("hashchange", syncPageWithBrowser);
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    const restoreSession = async () => {
      const hadSavedRoute = Boolean(readPageFromHash());

      const {
        data: { session },
      } = await supabase.auth.getSession();

      const restoredUser = await hydrateUser(session?.user || null);

      if (!isMounted) return;

      if (restoredUser && !hadSavedRoute) {
        const dashboardPage = getDashboardPage(restoredUser.role);

        setCurrentPage(dashboardPage);
        setPrevPage("landing");

        writePageToHistory(dashboardPage, true);
      }

      setAuthLoading(false);
    };

    void restoreSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      void hydrateUser(session?.user || null);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [hydrateUser]);

  const login = useCallback(
    async (email: string, password: string) => {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

      if (error || !data.user) {
        throw new Error("Correo o contraseña incorrectos.");
      }

      const appUser = await hydrateUser(data.user);

      if (!appUser) {
        throw new Error(
          "No se pudo cargar tu perfil. Intenta iniciar sesión nuevamente."
        );
      }

      toast.success(`Bienvenido, ${appUser.name} 👋`);

      return appUser.role;
    },
    [hydrateUser]
  );

  const logout = useCallback(async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      toast.error("No se pudo cerrar la sesión.");
      return;
    }

    navigate("landing");
    toast.success("Sesión cerrada correctamente.");
  }, [navigate]);

  const register = useCallback(
    async (data: RegisterData): Promise<RegisterResult> => {
      const { data: authData, error } = await supabase.auth.signUp({
        email: data.email.trim().toLowerCase(),
        password: data.password,
        options: {
          data: {
            name: data.name.trim(),
            role: data.role,
            career: data.career?.trim() || "",
            university: data.university?.trim() || "",
          },
        },
      });

      if (error || !authData.user) {
        throw new Error(
          error?.message || "No se pudo crear la cuenta. Inténtalo otra vez."
        );
      }

      if (data.role === "org" && authData.session) {
        const { error: organizationError } = await supabase
          .from("organizations")
          .update({
            organization_type: data.orgType || "Organización",
            responsible_name: data.responsible?.trim() || data.name.trim(),
            description: data.description?.trim() || "",
          })
          .eq("owner_id", authData.user.id);

        if (organizationError) {
          throw new Error(
            "La cuenta fue creada, pero no se pudieron guardar los datos de la organización."
          );
        }
      }

      const requiresEmailConfirmation = !authData.session;

      if (!requiresEmailConfirmation) {
        await hydrateUser(authData.user);
      }

      return {
        role: data.role,
        requiresEmailConfirmation,
      };
    },
    [hydrateUser]
  );

  const hasApplied = useCallback(
    (opportunityId: string) =>
      Boolean(
        user?.role === "student" &&
          applications.some(
            (application) =>
              application.studentId === user.id &&
              application.opportunityId === opportunityId
          )
      ),
    [applications, user]
  );

  const addApplication = useCallback(
    async (opportunity: Opportunity, message: string) => {
      if (!user || user.role !== "student") {
        toast.error("Solo los estudiantes pueden postular.");
        return false;
      }

      if (hasApplied(opportunity.id)) {
        toast.error("Ya postulaste a esta oportunidad.");
        return false;
      }

      const { error } = await supabase.from("applications").insert({
        opportunity_id: opportunity.id,
        message: getPlainMessage(message),
        motivation: extractApplicationPart(message, "Motivación"),
        availability: extractApplicationPart(message, "Disponibilidad"),
      });

      if (error) {
        toast.error("No se pudo enviar la postulación.");
        console.error(error);
        return false;
      }

      await refreshData();
      toast.success("Postulación enviada correctamente.");
      return true;
    },
    [hasApplied, refreshData, user]
  );

  const addOpportunity = useCallback(
    async (data: Partial<Opportunity>) => {
      if (!user || user.role !== "org") {
        toast.error("Solo una organización puede publicar oportunidades.");
        return false;
      }

      const { data: organization, error: organizationError } = await supabase
        .from("organizations")
        .select("id, status")
        .eq("owner_id", user.id)
        .maybeSingle();

      if (organizationError || !organization) {
        toast.error("No se encontró la organización vinculada a tu cuenta.");
        return false;
      }

      const colors = getColorsByArea(data.area || "Tecnología");

      const { error } = await supabase.from("opportunities").insert({
        organization_id: organization.id,
        title: data.title?.trim() || "Nueva oportunidad",
        category: data.category || getCategoryFromType(data.type || "Voluntariado"),
        opportunity_type: data.type || "Voluntariado",
        modality: data.modality || "Remoto",
        area: data.area || "Tecnología",
        skills: data.skills || [],
        duration: data.duration || "1 mes",
        vacancies: data.vacancies || 1,
        benefit: data.benefit || "Certificado",
        description: data.description?.trim() || "",
        objective: data.objective?.trim() || "",
        activities: data.activities || [],
        deadline: data.deadline || null,
        hours: data.hours || 20,
        difficulty: data.difficulty || "Intermedio",
        color: colors.color,
        bg_color: colors.bgColor,
        status: "pending",
      });

      if (error) {
        toast.error(
          "No se pudo publicar. Verifica que tu organización esté aprobada."
        );
        console.error(error);
        return false;
      }

      await refreshData();
      toast.success("Oportunidad enviada para revisión.");
      return true;
    },
    [refreshData, user]
  );

  const approveOpportunity = useCallback(
    async (id: string) => {
      const { error } = await supabase
        .from("opportunities")
        .update({ status: "published" })
        .eq("id", id);

      if (error) {
        toast.error("No se pudo aprobar la oportunidad.");
        return;
      }

      await refreshData();
      toast.success("Oportunidad aprobada y publicada.");
    },
    [refreshData]
  );

  const rejectOpportunity = useCallback(
    async (id: string) => {
      const { error } = await supabase
        .from("opportunities")
        .update({ status: "rejected" })
        .eq("id", id);

      if (error) {
        toast.error("No se pudo rechazar la oportunidad.");
        return;
      }

      await refreshData();
      toast.success("Oportunidad rechazada.");
    },
    [refreshData]
  );

  const approveOrg = useCallback(
    async (id: string) => {
      const { error } = await supabase
        .from("organizations")
        .update({ status: "approved" })
        .eq("id", id);

      if (error) {
        toast.error("No se pudo aprobar la organización.");
        return;
      }

      await refreshData();
      toast.success("Organización aprobada correctamente.");
    },
    [refreshData]
  );

  const rejectOrg = useCallback(
    async (id: string) => {
      const organization = orgRecords.find((item) => item.id === id);

      const { error } = await supabase
        .from("organizations")
        .update({ status: "rejected" })
        .eq("id", id);

      if (error) {
        toast.error("No se pudo rechazar la organización.");
        return;
      }

      if (organization?.ownerId) {
        await supabase
          .from("profiles")
          .update({ status: "suspended" })
          .eq("id", organization.ownerId);
      }

      await refreshData();
      toast.success("Organización rechazada.");
    },
    [orgRecords, refreshData]
  );

  const acceptApplicant = useCallback(
    async (id: string) => {
      const { error } = await supabase
        .from("applications")
        .update({ status: "accepted" })
        .eq("id", id);

      if (error) {
        toast.error("No se pudo aceptar al postulante.");
        return;
      }

      await refreshData();
      toast.success("Postulante aceptado.");
    },
    [refreshData]
  );

  const rejectApplicant = useCallback(
    async (id: string) => {
      const { error } = await supabase
        .from("applications")
        .update({ status: "rejected" })
        .eq("id", id);

      if (error) {
        toast.error("No se pudo rechazar al postulante.");
        return;
      }

      await refreshData();
      toast.success("Postulante rechazado.");
    },
    [refreshData]
  );

  const suspendUser = useCallback(
    async (id: string) => {
      const { error } = await supabase
        .from("profiles")
        .update({ status: "suspended" })
        .eq("id", id);

      if (error) {
        toast.error("No se pudo suspender al usuario.");
        return;
      }

      await refreshData();
      toast.success("Usuario suspendido.");
    },
    [refreshData]
  );

  const activateUser = useCallback(
    async (id: string) => {
      const { error } = await supabase
        .from("profiles")
        .update({ status: "active" })
        .eq("id", id);

      if (error) {
        toast.error("No se pudo activar al usuario.");
        return;
      }

      await refreshData();
      toast.success("Usuario activado.");
    },
    [refreshData]
  );

  const markAllRead = useCallback(async () => {
    if (!user) return;

    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("recipient_id", user.id)
      .eq("is_read", false);

    if (error) {
      console.error(error);
      return;
    }

    setNotifications((current) =>
      current.map((notification) => ({
        ...notification,
        read: true,
      }))
    );
  }, [user]);

  const unreadCount = useMemo(
    () => notifications.filter((notification) => !notification.read).length,
    [notifications]
  );

  return (
    <AppContext.Provider
      value={{
        user,
        authLoading,
        login,
        logout,
        register,

        opportunities,
        applications,
        applicants,
        orgRecords,
        userRecords,
        notifications,
        unreadCount,

        addApplication,
        hasApplied,

        addOpportunity,
        approveOpportunity,
        rejectOpportunity,

        approveOrg,
        rejectOrg,

        acceptApplicant,
        rejectApplicant,

        suspendUser,
        activateUser,

        markAllRead,

        showAuthGuard,
        setShowAuthGuard,

        currentPage,
        prevPage,
        navigate,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error("useApp debe usarse dentro de AppProvider.");
  }

  return context;
}