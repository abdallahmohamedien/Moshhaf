export const palette = {
  primary: "#2D5A27", // الأخضر الزيتوني (السكينة)
  secondary: "#8DA47E", // أخضر فاتح للمسافات والهوامش
  background: "#FDFBF7", // خلفية كريمي مريحة
  card: "#FFFFFF", // أبيض ناصع للكروت
  text: "#1A1A1A", // أسود ناعم للنصوص
  textSecondary: "#666666",
  gold: "#D4AF37", // للتمييز (رقم الآية مثلاً)
  error: "#B00020",
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const typography = {
  h1: {
    fontSize: 32,
    fontWeight: "700" as const,
    color: palette.primary,
  },
  h2: {
    fontSize: 24,
    fontWeight: "600" as const,
    color: palette.primary,
  },
  body: {
    fontSize: 16,
    color: palette.text,
    lineHeight: 24,
  },
  caption: {
    fontSize: 12,
    color: palette.textSecondary,
  },
};
