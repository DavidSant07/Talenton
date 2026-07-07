import { supabase } from "./supabase";

export interface PlatformSettings {
  platform_name: string;
  support_email: string | null;
  allow_student_registration: boolean;
  allow_org_registration: boolean;
  maintenance_mode: boolean;
}

export async function getPlatformSettings(): Promise<PlatformSettings> {
  const { data, error } = await supabase
    .from("platform_settings")
    .select(
      "platform_name, support_email, allow_student_registration, allow_org_registration, maintenance_mode"
    )
    .eq("id", true)
    .maybeSingle();

  if (error || !data) {
    throw new Error(
      "No se pudo verificar la configuración de la plataforma."
    );
  }

  return data as PlatformSettings;
}

export function getRegistrationBlockMessage(
  settings: PlatformSettings,
  role: "student" | "org"
) {
  if (settings.maintenance_mode) {
    return "TALENTON se encuentra temporalmente en mantenimiento.";
  }

  if (role === "student" && !settings.allow_student_registration) {
    return "El registro de estudiantes está deshabilitado temporalmente.";
  }

  if (role === "org" && !settings.allow_org_registration) {
    return "El registro de organizaciones está deshabilitado temporalmente.";
  }

  return "";
}

