import type { ButtonHTMLAttributes } from "react";

export function Button({
  primary = false,
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { primary?: boolean }) {
  const look = primary
    ? "border-ink bg-ink text-surface hover:opacity-85"
    : "border-control bg-surface hover:bg-sunken";
  return (
    <button
      type="button"
      className={`min-h-11 rounded-md border px-4 text-base font-bold disabled:cursor-not-allowed disabled:opacity-45 ${look} ${className}`}
      {...props}
    />
  );
}
