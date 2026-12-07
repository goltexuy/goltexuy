export const PASSWORD_PATTERN = "(?=.*\\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[\\W_]).{8,}";
export const PASSWORD_REGEX = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[\W_]).{8,}$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function validateEmail(email: string): string | null {
  const normalized = normalizeEmail(email);
  if (!normalized) {
    return "Ingresá tu correo electrónico.";
  }
  if (!EMAIL_REGEX.test(normalized) || normalized.length > 200) {
    return "Ingresá un correo con el formato vos@ejemplo.com.";
  }
  return null;
}

export function validateName(name: string): string | null {
  const trimmed = name.trim();
  if (trimmed.length < 2) {
    return "Ingresá tu nombre completo (al menos 2 caracteres).";
  }
  if (trimmed.length > 160) {
    return "El nombre no puede superar los 160 caracteres.";
  }
  return null;
}

export function validateNewPassword(password: string): string | null {
  if (!password || password.length < 8) {
    return "La contraseña debe tener al menos 8 caracteres.";
  }
  if (password.length > 128) {
    return "La contraseña no puede superar los 128 caracteres.";
  }
  if (!PASSWORD_REGEX.test(password)) {
    return "La contraseña no cumple con todos los requisitos indicados arriba.";
  }
  return null;
}

export function sanitizeCallbackUrl(raw: string | undefined | null): string {
  if (!raw) return "/cuenta";
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/\\")) {
    return "/cuenta";
  }
  try {
    const parsed = new URL(trimmed, "http://localhost");
    if (parsed.origin !== "http://localhost") {
      return "/cuenta";
    }
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return "/cuenta";
  }
}
