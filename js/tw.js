// Deckly theme for the Tailwind play CDN. Load right after the Tailwind script.
// Studio palette: electric indigo + lime on ink and a soft off-white canvas.
// Older colour names map onto these so every page stays consistent.
const B = { DEFAULT: "#E4572E", deep: "#E4572E", soft: "#FDEBDD", mint: "#FDEBDD" };
const Y = { DEFAULT: "#E4572E", soft: "#FDEBDD", deep: "#E4572E" };
tailwind.config = {
  theme: {
    extend: {
      colors: {
        ink: "#0E0E10", paper: "#F5F5F3", navy: "#0E0E10", forest: "#0E0E10",
        blue: B, ledger: B, cobalt: B, green: B, violet: B, pink: B, coral: B,
        yellow: Y, sun: Y, lime: Y,
        orange: { DEFAULT: "#E4572E", soft: "#FFEDE3" },
        magenta: { DEFAULT: "#E0177A", soft: "#FCE4F0" },
        teal: { DEFAULT: "#14B8A0", soft: "#DDF7F2" },
        amber: { owe: "#E4572E", wash: "#FDEBDD" },
        danger: "#E4572E", line: "#EAEAE6", muted: "#6B6B73", faint: "#A6A6AD",
      },
      fontFamily: {
        display: ['"Inter Tight"', '"Inter"', "system-ui", "sans-serif"],
        sans: ['"Inter"', "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
      },
      letterSpacing: { tightest: "-.045em" },
    },
  },
};
