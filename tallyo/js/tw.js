// Tallyo theme for the Tailwind play CDN. Load right after the Tailwind script.
// Studio palette: electric indigo + lime on ink and a soft off-white canvas.
// Older colour names map onto these so every page stays consistent.
const B = { DEFAULT: "#3D2EFF", deep: "#2A1ED6", soft: "#EEECFF", mint: "#EEECFF" };
const Y = { DEFAULT: "#DDFF4A", soft: "#F4FFD1", deep: "#4F5E00" };
tailwind.config = {
  theme: {
    extend: {
      colors: {
        ink: "#0E0E10", paper: "#F5F5F3", navy: "#0E0E10", forest: "#0E0E10",
        blue: B, ledger: B, cobalt: B, green: B, violet: B, pink: B, coral: B,
        yellow: Y, sun: Y, lime: Y,
        orange: { DEFAULT: "#FF6B2C", soft: "#FFEDE3" },
        magenta: { DEFAULT: "#E0177A", soft: "#FCE4F0" },
        teal: { DEFAULT: "#14B8A0", soft: "#DDF7F2" },
        amber: { owe: "#4F5E00", wash: "#F4FFD1" },
        danger: "#E5484D", line: "#EAEAE6", muted: "#6B6B73", faint: "#A6A6AD",
      },
      fontFamily: {
        display: ['"Inter Tight"', '"Inter"', "system-ui", "sans-serif"],
        sans: ['"Inter"', "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
      },
      letterSpacing: { tightest: "-.045em" },
    },
  },
};
