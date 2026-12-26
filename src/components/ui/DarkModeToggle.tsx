"use client";

import { cn } from "@utils/helpers";
import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react";
import { type Theme, useTheme } from "@/contexts/ThemeProvider";

const OPTIONS: {
  value: Theme;
  label: string;
  icon: typeof SunIcon;
}[] = [
  { value: "light", label: "Light", icon: SunIcon },
  { value: "dark", label: "Dark", icon: MoonIcon },
  { value: "system", label: "System", icon: MonitorIcon },
];

/* Segmented Shinobi theme switcher rendered as a footer row inside the
   profile dropdown. Plain buttons (not DropdownMenuItem) so picking a theme
   doesn't close the menu. */
export default function DarkModeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
      <span
        className={
          "whitespace-nowrap font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-nb-gray-400"
        }
      >
        Theme
      </span>
      <div
        role="group"
        aria-label="Theme"
        className={
          "flex items-center gap-0.5 rounded-lg border border-nb-gray-800 bg-nb-gray-950/70 p-1"
        }
      >
        {OPTIONS.map(({ value, label, icon: Icon }) => (
          <button
            key={value}
            type="button"
            title={label}
            aria-label={`${label} theme`}
            aria-pressed={theme === value}
            onClick={() => setTheme(value)}
            className={cn(
              "flex size-6 items-center justify-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-netbird/60",
              theme === value
                ? "bg-netbird text-white shadow-sm"
                : "text-nb-gray-400 hover:bg-nb-gray-800 hover:text-nb-gray-100",
            )}
          >
            <Icon size={13} />
          </button>
        ))}
      </div>
    </div>
  );
}
