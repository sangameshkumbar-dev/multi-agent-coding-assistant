import { createFileRoute } from "@tanstack/react-router";
import {
  Bug,
  Check,
  Code2,
  FlaskConical,
  ListChecks,
  Loader2,
  Play,
  RotateCcw,
  SearchCheck,
  X,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState, type CSSProperties } from "react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  AGENTS,
  LANGUAGES,
  STEPS,
  getLanguage,
  outputOf,
  statusOf,
  type AgentId,
  type AgentStatus,
} from "@/lib/agents";
import { cn } from "@/lib/utils";

const TITLE = "Multi Agent Coding Assistant";
const DESCRIPTION =
  "Describe a coding task in plain language and five AI agents plan, write, review, test and debug it together.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const ICONS: Record<AgentId, LucideIcon> = {
  planner: ListChecks,
  coder: Code2,
  reviewer: SearchCheck,
  tester: FlaskConical,
  debugger: Bug,
};

const STATUS_LABEL: Record<AgentStatus, string> = {
  idle: "Waiting",
  running: "Working",
  done: "Done",
  failed: "Tests failed",
};

const EXAMPLES = [
  "Write a function that returns the average of a list of numbers",
  "Build a program that checks whether a word is a palindrome",
  "Create a function that sorts student records by marks",
];

function StatusBadge({ status }: { status: AgentStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[11px] uppercase tracking-wide",
        status === "idle" && "border-border text-muted-foreground",
        status === "running" && "border-(--agent) text-(--agent)",
        status === "done" && "border-transparent bg-(--agent) text-background",
        status === "failed" && "border-destructive text-destructive",
      )}
    >
      {status === "running" && <Loader2 className="size-3 animate-spin" />}
      {status === "done" && <Check className="size-3" />}
      {status === "failed" && <X className="size-3" />}
      {STATUS_LABEL[status]}
    </span>
  );
}

function Index() {
  const [task, setTask] = useState("");
  const [submitted, setSubmitted] = useState("");
  const [language, setLanguage] = useState("python");
  const [step, setStep] = useState(-1);
  const [selected, setSelected] = useState<AgentId>("planner");

  const running = step >= 0 && step < STEPS.length;
  const finished = step >= STEPS.length;

  useEffect(() => {
    if (step < 0 || step >= STEPS.length) return;
    const timer = setTimeout(() => {
      const next = step + 1;
      setStep(next);
      const agent = STEPS[next];
      if (agent) setSelected(agent);
    }, 1500);
    return () => clearTimeout(timer);
  }, [step]);

  function start() {
    const text = task.trim();
    if (!text) return;
    setSubmitted(text);
    setSelected("planner");
    setStep(0);
  }

  function reset() {
    setStep(-1);
    setSubmitted("");
    setSelected("planner");
  }

  const active = AGENTS.find((a) => a.id === selected) ?? AGENTS[0]!;
  const ActiveIcon = ICONS[active.id];
  const activeStatus = statusOf(active.id, step);
  const output = outputOf(active.id, step, submitted, language);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6 sm:py-12">
      <header className="flex flex-col gap-3">
        <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-primary">
          <Code2 className="size-4" />
          5 agents · 1 task
        </div>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">{TITLE}</h1>
        <p className="max-w-2xl text-base text-muted-foreground">
          Describe a coding task in plain language. The agents plan it, write the code, review it,
          test it and fix what breaks.
        </p>
      </header>

      <section className="rounded-xl border bg-card p-4 sm:p-5">
        <label htmlFor="task" className="mb-2 block font-mono text-xs uppercase tracking-wide text-muted-foreground">
          Your coding task
        </label>
        <Textarea
          id="task"
          value={task}
          onChange={(e) => setTask(e.target.value)}
          placeholder="e.g. Write a function that returns the average of a list of numbers"
          rows={3}
          disabled={running}
          className="resize-none bg-code font-mono text-sm"
        />
        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {EXAMPLES.map((example) => (
              <button
                key={example}
                type="button"
                disabled={running}
                onClick={() => setTask(example)}
                className="rounded-full border px-3 py-1 text-left text-xs text-muted-foreground transition-colors hover:border-primary hover:text-foreground disabled:opacity-50"
              >
                {example}
              </button>
            ))}
          </div>
          <div className="flex shrink-0 gap-2">
            {(running || finished) && (
              <Button variant="outline" onClick={reset}>
                <RotateCcw /> Reset
              </Button>
            )}
            <Button onClick={start} disabled={running || !task.trim()}>
              {running ? <Loader2 className="animate-spin" /> : <Play />}
              {running ? "Agents working" : "Run agents"}
            </Button>
          </div>
        </div>
      </section>

      <section aria-label="Agents" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {AGENTS.map((agent, index) => {
          const Icon = ICONS[agent.id];
          const status = statusOf(agent.id, step);
          const isSelected = agent.id === selected;
          return (
            <div
              key={agent.id}
              style={{ "--agent": agent.color } as CSSProperties}
              className={cn(
                "flex flex-col rounded-xl border bg-card transition-colors",
                isSelected ? "border-(--agent)" : "hover:border-input",
                agent.id === "debugger" && "sm:col-span-2 lg:col-span-1",
              )}
            >
              <button
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelected(agent.id)}
                className="flex flex-1 flex-col gap-3 rounded-xl p-4 text-left outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="flex items-center justify-between">
                  <span className="flex size-10 items-center justify-center rounded-lg bg-(--agent)/15 text-(--agent)">
                    <Icon className="size-5" />
                  </span>
                  <span className="font-mono text-xs text-muted-foreground">0{index + 1}</span>
                </span>
                <span className="text-base font-semibold leading-tight">{agent.name}</span>
                <span className="text-sm leading-snug text-muted-foreground">{agent.role}</span>
                <span className="mt-auto pt-1">
                  <StatusBadge status={status} />
                </span>
              </button>
              {agent.id === "coder" && (
                <div className="border-t p-3">
                  <label
                    htmlFor="language"
                    className="mb-1.5 block font-mono text-[11px] uppercase tracking-wide text-muted-foreground"
                  >
                    Language
                  </label>
                  <Select value={language} onValueChange={setLanguage}>
                    <SelectTrigger id="language" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {LANGUAGES.map((lang) => (
                        <SelectItem key={lang.id} value={lang.id}>
                          {lang.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
          );
        })}
      </section>

      <section
        aria-label={`${active.name} output`}
        style={{ "--agent": active.color } as CSSProperties}
        className="overflow-hidden rounded-xl border bg-card"
      >
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <ActiveIcon className="size-5 shrink-0 text-(--agent)" />
            <h2 className="truncate text-base font-semibold">{active.name}</h2>
            {output && (
              <span className="hidden truncate font-mono text-xs text-muted-foreground sm:inline">
                {output.label}
              </span>
            )}
          </div>
          <StatusBadge status={activeStatus} />
        </div>
        <div className="min-h-64 bg-code p-4">
          {output ? (
            <pre className="overflow-x-auto whitespace-pre-wrap font-mono text-sm leading-relaxed text-foreground">
              {output.body}
            </pre>
          ) : (
            <p className="font-mono text-sm text-muted-foreground">
              {activeStatus === "running"
                ? `${active.name} is working…`
                : step < 0
                  ? "Type a task above and press Run agents. Each agent's result appears here."
                  : `${active.name} is waiting for its turn.`}
            </p>
          )}
        </div>
        <div className="border-t px-4 py-2 font-mono text-xs text-muted-foreground">
          Sample output for demonstration · {getLanguage(language).name}
        </div>
      </section>
    </main>
  );
}
