import { create } from "zustand";
import { persist } from "zustand/middleware";

interface ThemeState {
  theme: "light" | "dark";
  isExplicitChoice: boolean;
  toggleTheme: () => void;
  setTheme: (theme: "light" | "dark") => void;
}

const getSystemTheme = (): "light" | "dark" => {
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
};

const applyTheme = (theme: "light" | "dark") => {
  document.documentElement.classList.toggle("dark", theme === "dark");
};

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      theme: getSystemTheme(),
      isExplicitChoice: false,
      toggleTheme: () =>
        set((state) => {
          const newTheme = state.theme === "light" ? "dark" : "light";
          applyTheme(newTheme);
          return { theme: newTheme, isExplicitChoice: true };
        }),
      setTheme: (theme) => {
        applyTheme(theme);
        set({ theme, isExplicitChoice: true });
      },
    }),
    {
      name: "theme-storage",
      onRehydrateStorage: () => (state) => {
        if (state) {
          // If user hasn't made explicit choice, use system theme
          if (!state.isExplicitChoice) {
            const systemTheme = getSystemTheme();
            applyTheme(systemTheme);
            state.theme = systemTheme;
          } else {
            applyTheme(state.theme);
          }

          // Listen for system theme changes
          const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
          const handleChange = (e: MediaQueryListEvent) => {
            const currentState = useThemeStore.getState();
            // Only apply system theme changes if user hasn't made explicit choice
            if (!currentState.isExplicitChoice) {
              const newTheme = e.matches ? "dark" : "light";
              applyTheme(newTheme);
              useThemeStore.setState({ theme: newTheme });
            }
          };
          mediaQuery.addEventListener("change", handleChange);
        }
      },
    }
  )
);
