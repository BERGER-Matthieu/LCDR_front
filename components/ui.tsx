import type { ButtonHTMLAttributes, InputHTMLAttributes, TextareaHTMLAttributes } from "react";

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" | "danger" }) {
  const styles = {
    primary: "bg-ink text-white hover:bg-ink/90",
    ghost: "border border-line bg-white text-ink hover:bg-canvas",
    danger: "border border-poster-rust/40 text-poster-rust hover:bg-poster-rust/10",
  }[variant];

  return (
    <button
      className={`rounded-full px-5 py-2.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${styles} ${className}`}
      {...props}
    />
  );
}

export function TextField({ label, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-medium text-ink/80">{label}</span>
      <input
        className="rounded-xl border border-line bg-white px-4 py-2.5 text-ink placeholder:text-ink/35 focus:outline-none"
        {...props}
      />
    </label>
  );
}

export function TextAreaField({
  label,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-medium text-ink/80">{label}</span>
      <textarea
        className="min-h-[110px] rounded-xl border border-line bg-white px-4 py-2.5 text-ink placeholder:text-ink/35 focus:outline-none"
        {...props}
      />
    </label>
  );
}

export function ErrorBanner({ message }: { message: string }) {
  return (
    <div className="rounded-xl border border-poster-rust/30 bg-poster-rust/10 px-4 py-3 text-sm text-poster-rust">
      {message}
    </div>
  );
}

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="rounded-xl2 border border-dashed border-line bg-white/50 px-6 py-16 text-center">
      <p className="font-display text-lg uppercase tracking-tight text-ink/80">{title}</p>
      {hint && <p className="mt-2 text-sm text-ink/50">{hint}</p>}
    </div>
  );
}

export function LoadingState() {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="h-56 animate-pulse rounded-xl2 border border-line bg-white/60" />
      ))}
    </div>
  );
}
