export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  cardPadding: 24,
  xxl: 32,
} as const;

export const radii = {
  sm: 8,
  logo: 12,
  input: 14,
  button: 14,
  cardSurface: 18,
  card: 28,
  pill: 999,
} as const;

export const sizes = {
  inputHeight: 54,
  buttonHeight: 52,
  buttonCompactHeight: 48,
  heroMinHeight: 396,
  cardOverlap: 42,
  maxAppWidth: 430,
} as const;

export const shadows = {
  card: {
    shadowColor: '#0B1220',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
} as const;
