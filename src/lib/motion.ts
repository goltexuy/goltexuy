/**
 * Tokens de animación compartidos para todo el sitio (curvas GPU-friendly).
 */
export const MOTION_EASE = [0.22, 1, 0.36, 1] as const;

export const MOTION_DURATION = {
  fast: 0.18,
  base: 0.24,
  slow: 0.45,
} as const;

export const MOTION_SPRING_DRAWER = {
  type: "spring" as const,
  damping: 30,
  stiffness: 320,
};
