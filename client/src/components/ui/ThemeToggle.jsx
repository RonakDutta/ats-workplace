import React from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import Segmented from "./Segmented";
import { useTheme } from "../../lib/theme";

const OPTIONS = [
  { value: "light", label: "Light", icon: Sun },
  { value: "system", label: "System", icon: Monitor },
  { value: "dark", label: "Dark", icon: Moon },
];

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  return <Segmented label="Theme" value={theme} onChange={setTheme} options={OPTIONS} />;
}
