"use client";

type PreferenceToggleProps = {
  checked: boolean;
  onChange: (next: boolean) => void;
  id: string;
  label: string;
};

export function PreferenceToggle({
  checked,
  onChange,
  id,
  label,
}: PreferenceToggleProps) {
  return (
    <button
      type="button"
      id={id}
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      onKeyDown={(e) => {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          onChange(!checked);
        }
      }}
      className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
        checked ? "bg-sky-600" : "bg-zinc-200 dark:bg-zinc-600"
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-6 w-6 translate-x-0.5 rounded-full bg-white shadow transition-transform ${
          checked ? "translate-x-5" : "translate-x-0"
        }`}
        style={{ marginTop: "1px" }}
        aria-hidden
      />
    </button>
  );
}
