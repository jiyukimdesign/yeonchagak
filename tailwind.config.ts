import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#F7F7F5",
        ink: "#111827",
        accent: "#D93036",
        "accent-dark": "#B9252B",
        tint: "#FCE4E4",
        line: "#E5E5E0",
      },
      // 큰 패널 > 컨트롤 > 달력 칸 순으로 모서리를 줄여 위계를 만든다
      borderRadius: {
        panel: "20px",
        control: "12px",
        cell: "8px",
      },
      fontFamily: {
        sans: ["var(--font-noto)", "Noto Sans KR", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
