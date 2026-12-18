import type { ButtonHTMLAttributes } from "react";

export type ButtonVariant = "primary" | "secondary" | "danger";
export type ButtonSize = "md" | "sm";

const BASE =
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-sm transition-colors duration-100 ease-out " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50";

const VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-primary text-white enabled:hover:bg-primary-container focus-visible:outline-primary",
  secondary:
    "border border-outline-variant bg-surface-lowest text-on-surface enabled:hover:bg-surface-low focus-visible:outline-primary",
  danger:
    "bg-error-container text-on-error-container enabled:hover:bg-error enabled:hover:text-white focus-visible:outline-error",
};

const SIZES: Record<ButtonSize, string> = {
  md: "px-4 py-2 text-label",
  sm: "px-3 py-1 text-label-sm",
};

type ClassOptions = { variant?: ButtonVariant; size?: ButtonSize; className?: string };

/** Les classes d'un bouton, aussi utiles pour donner à un lien l'allure d'un bouton. */
export function buttonClasses({ variant = "primary", size = "md", className = "" }: ClassOptions = {}) {
  return `${BASE} ${VARIANTS[variant]} ${SIZES[size]} ${className}`;
}

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

/** Un vrai `<button>` : toutes ses props natives passent, plus `variant` et `size`. */
export function Button({ variant, size, className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={buttonClasses({ variant, size, className })} {...props} />;
}
