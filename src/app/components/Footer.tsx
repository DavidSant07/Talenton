import {
  Facebook,
  Instagram,
  Linkedin,
  Zap,
  type LucideIcon,
} from "lucide-react";

type Page =
  | "landing"
  | "talentos"
  | "organizaciones"
  | "oportunidades"
  | "impacto";

interface FooterProps {
  onNavigate: (page: Page) => void;
}

interface FooterLink {
  label: string;
  page: Page;
}

interface SocialLink {
  label: string;
  icon?: LucideIcon;
  customIcon?: "tiktok";
}

const FOOTER_LINKS: FooterLink[] = [
  { label: "Para talentos", page: "talentos" },
  { label: "Para organizaciones", page: "organizaciones" },
  { label: "Oportunidades", page: "oportunidades" },
  { label: "Impacto", page: "impacto" },
];

const CONTACT_LINKS = ["hola@talenton.io", "Soporte", "Prensa", "Alianzas"];

const LEGAL_LINKS = ["Términos", "Privacidad", "Cookies"];

const SOCIAL_LINKS: SocialLink[] = [
  { icon: Linkedin, label: "LinkedIn" },
  { icon: Instagram, label: "Instagram" },
  { icon: Facebook, label: "Facebook" },
  { customIcon: "tiktok", label: "TikTok" },
];

function TikTokIcon() {
  return (
    <svg
      className="h-4 w-4 fill-current text-white"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1 0-5.78c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 1 0 6.34 6.34V8.95a8.16 8.16 0 0 0 4.77 1.52V7.03a4.85 4.85 0 0 1-1.01-.34Z" />
    </svg>
  );
}

function SocialButton({ social }: { social: SocialLink }) {
  const Icon = social.icon;

  return (
    <button
      type="button"
      className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 transition-colors duration-200 hover:bg-[#2563EB]"
      aria-label={social.label}
    >
      {Icon ? <Icon className="h-4 w-4 text-white" /> : <TikTokIcon />}
    </button>
  );
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-[#0F172A] px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <button
              type="button"
              onClick={() => onNavigate("landing")}
              className="mb-4 flex items-center gap-2"
              aria-label="Ir al inicio de TALENTON"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563EB]">
                <Zap className="h-4 w-4 text-white" fill="white" />
              </div>

              <span className="text-xl font-extrabold text-white">
                TALENT<span className="text-[#10B981]">ON</span>
              </span>
            </button>

            <p className="mb-6 max-w-xs leading-7 text-white/50">
              Talento, oportunidad e impacto en un solo ecosistema.
            </p>

            <div className="flex gap-3">
              {SOCIAL_LINKS.map((social) => (
                <SocialButton key={social.label} social={social} />
              ))}
            </div>
          </div>

          <div>
            <h4 className="mb-4 text-[0.9375rem] font-bold text-white">
              Plataforma
            </h4>

            <ul className="space-y-3">
              {FOOTER_LINKS.map((link) => (
                <li key={link.page}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.page)}
                    className="text-sm text-white/50 transition-colors hover:text-white"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-[0.9375rem] font-bold text-white">
              Contacto
            </h4>

            <ul className="space-y-3">
              {CONTACT_LINKS.map((item) => (
                <li key={item}>
                  <button
                    type="button"
                    className="text-sm text-white/50 transition-colors hover:text-white"
                  >
                    {item}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 sm:flex-row">
          <p className="text-center text-[0.8125rem] text-white/35 sm:text-left">
            © 2026 TALENTON. Startup social HR Tech para transformar el talento
            y el impacto social.
          </p>

          <div className="flex gap-4">
            {LEGAL_LINKS.map((item) => (
              <button
                type="button"
                key={item}
                className="text-xs text-white/30 transition-colors hover:text-white/60"
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}