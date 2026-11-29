import type { KeyboardEvent } from "react";
import { AGENTS, type AgentId } from "@/lib/agents";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

type Props = {
  value: AgentId;
  onChange: (id: AgentId) => void;
  disabled?: boolean;
};

export function AgentSelector({ value, onChange, disabled = false }: Props) {
  const navigateWithKeyboard = (event: KeyboardEvent<HTMLDivElement>) => {
    if (disabled || !(event.target instanceof HTMLElement)) return;
    const current = event.target.closest<HTMLElement>("[data-agent-id]")?.dataset["agentId"];
    const index = AGENTS.findIndex((agent) => agent.id === current);
    if (index < 0) return;
    let nextIndex: number;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") nextIndex = (index + 1) % AGENTS.length;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") nextIndex = (index - 1 + AGENTS.length) % AGENTS.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = AGENTS.length - 1;
    else return;
    event.preventDefault();
    event.stopPropagation();
    const next = AGENTS[nextIndex];
    if (!next) return;
    onChange(next.id);
    document.getElementById(`agent-${next.id}`)?.focus({ preventScroll: true });
  };

  return (
    <RadioGroup
      aria-label="Elige tu agente de Mycelium"
      value={value}
      onValueChange={(next) => {
        const agent = AGENTS.find((item) => item.id === next);
        if (agent) onChange(agent.id);
      }}
      onKeyDown={navigateWithKeyboard}
      disabled={disabled}
      className="agent-selector flex shrink-0 flex-nowrap gap-2 overflow-x-auto overscroll-x-contain py-2 pr-1"
    >
      {AGENTS.map((agent) => (
        <RadioGroupItem
          key={agent.id}
          id={`agent-${agent.id}`}
          data-agent-id={agent.id}
          value={agent.id}
          aria-label={`${agent.name}: ${agent.description}`}
          className="agent-choice inline-flex aspect-auto h-auto min-h-12 w-auto min-w-12 flex-none cursor-pointer items-center justify-center gap-2 rounded-full border-border bg-card px-3 py-2 text-xs text-muted-foreground shadow-none hover:border-spore hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring data-[state=checked]:border-spore data-[state=checked]:bg-spore/15 data-[state=checked]:text-foreground"
        >
          <span aria-hidden="true" className="text-lg leading-none">{agent.avatar}</span>
          <span>{agent.name}</span>
        </RadioGroupItem>
      ))}
    </RadioGroup>
  );
}
