import React from "react";
import { cn } from "../lib/cn";
import { initials } from "../lib/session";

const HUES = ["hue-sky", "hue-lilac", "hue-coral", "hue-sun", "hue-pink", "hue-mint"];

/** The same name always gets the same colour. */
const hueFor = (name) => HUES[[...name].reduce((sum, letter) => (sum * 31 + letter.codePointAt(0)) % 9973, 7) % HUES.length];

/** A tinted square that stands for a person, role, company or file. Decoration only: the name is always beside it. */
export default function Initials({ name, icon: Icon, large, className }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex items-center justify-center shrink-0 bg-hue-soft text-hue-ink font-semibold select-none [print-color-adjust:exact]",
        large ? "size-13 rounded-xl text-[18px]" : "size-9 rounded-lg text-[12.5px]",
        hueFor(name),
        className,
      )}
    >
      {Icon ? <Icon className={large ? "size-6" : "size-4"} /> : initials(name.replace(/[^\p{L}\p{N}\s]/gu, " "))}
    </span>
  );
}
