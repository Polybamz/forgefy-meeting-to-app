import { useEffect, useState } from "react";
import { toast } from "sonner";
import { fetchAgents, type CodingAgentOption } from "@/lib/api";

/* Fall back to the two known agents so the picker still renders offline. */
const FALLBACK_AGENTS: CodingAgentOption[] = [
  {
    key: "forgefy",
    display_name: "Forgefy Agent",
    available: true,
    status: "available",
    label: "Available",
  },
  {
    key: "claude_code",
    display_name: "Claude Code",
    available: false,
    status: "not_configured",
    label: "Not configured",
  },
];

/**
 * The Forgefy Agent / Claude Code choice, shared by project settings and the
 * account-wide default. `save` resolves to null on success, else the server's
 * reason, which is shown and the selection rolled back.
 */
export function CodingAgentPicker({
  current,
  save,
}: {
  current: string;
  save: (key: string) => Promise<string | null>;
}) {
  const [agents, setAgents] = useState<CodingAgentOption[]>([]);
  const [selected, setSelected] = useState<string>(current);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => setSelected(current), [current]);

  useEffect(() => {
    let alive = true;
    fetchAgents()
      .then((opts) => {
        if (alive) setAgents(opts.length ? opts : FALLBACK_AGENTS);
      })
      .catch(() => {
        if (alive) setAgents(FALLBACK_AGENTS);
      });
    return () => {
      alive = false;
    };
  }, []);

  async function handleSelect(key: string) {
    if (key === selected || saving) return;
    setSaving(true);
    setError("");
    const prev = selected;
    setSelected(key); // optimistic
    try {
      const failure = await save(key);
      if (failure) {
        setSelected(prev); // roll back: the server refused (e.g. agent not set up)
        setError(failure);
        return;
      }
      toast.success(
        `Coding agent set to ${key === "claude_code" ? "Claude Code" : "Forgefy Agent"}.`,
      );
    } catch {
      setSelected(prev); // roll back on failure
      setError("Could not save the coding agent. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div className="flex flex-col gap-2">
        {agents.length === 0 ? (
          <p className="text-[12px] text-text-muted">Loading agents…</p>
        ) : (
          agents.map((opt) => {
            const active = opt.key === selected;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => void handleSelect(opt.key)}
                disabled={saving || (!opt.available && !active)}
                className={`flex flex-col items-start gap-0.5 px-4 py-3 rounded-lg border text-left transition-all disabled:opacity-60 disabled:cursor-not-allowed ${
                  active
                    ? "border-accent bg-accent/5 ring-1 ring-accent"
                    : "border-border hover:border-text-muted bg-warm-white"
                }`}
              >
                <span className={`text-[13px] font-medium ${active ? "text-accent" : "text-ink"}`}>
                  {active && <span className="mr-1">✓</span>}
                  {opt.display_name}
                </span>
                <span className="text-[11px] text-text-muted">{opt.label}</span>
              </button>
            );
          })
        )}
      </div>

      {error && <p className="text-[12px] text-destructive mt-2">{error}</p>}
    </>
  );
}
