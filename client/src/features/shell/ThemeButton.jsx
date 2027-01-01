import React from "react";
import { Moon, Sun } from "lucide-react";
import { IconButton } from "../../components/ui/Button";
import { useTheme } from "../../lib/theme";

export default function ThemeButton() {
  const { dark, setTheme } = useTheme();
  return <IconButton icon={dark ? Sun : Moon} label={dark ? "Use light mode" : "Use dark mode"} onClick={() => setTheme(dark ? "light" : "dark")} />;
}
