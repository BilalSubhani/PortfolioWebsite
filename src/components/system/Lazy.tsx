'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/cn';
import { useRole } from '@/lib/role';

// The System's heavy, interactive pieces (Load Lab, skills explorer, terminal) are only
// fetched and mounted when the System is what's showing, so Story readers never download
// them. Each keeps a placeholder of its own size so nothing jumps when it arrives.
function DevOnly({ children, fallback }: { children: React.ReactNode; fallback: React.ReactNode }) {
  const role = useRole();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return <>{mounted && role === 'dev' ? children : fallback}</>;
}

function Placeholder({ className, label }: { className: string; label: string }) {
  return (
    <div className={cn('grid place-items-center border border-line bg-surface font-mono text-xs text-muted', className)} aria-busy="true">
      <span>
        loading {label}
        <span className="animate-pulse">…</span>
      </span>
    </div>
  );
}

const LoadLabImpl = dynamic(() => import('../lab/LoadLab'), {
  ssr: false,
  loading: () => <Placeholder className="h-[560px] sm:h-[520px]" label="lab" />,
});
const SkillsIDEImpl = dynamic(() => import('../skills/SkillsIDE'), {
  ssr: false,
  loading: () => <Placeholder className="h-[640px] lg:h-[440px]" label="stack.json" />,
});
const TerminalImpl = dynamic(() => import('../terminal/Terminal'), {
  ssr: false,
  loading: () => <Placeholder className="h-full" label="terminal" />,
});

export function LazyLoadLab() {
  return (
    <DevOnly fallback={<Placeholder className="h-[560px] sm:h-[520px]" label="lab" />}>
      <LoadLabImpl />
    </DevOnly>
  );
}

export function LazySkillsIDE() {
  return (
    <DevOnly fallback={<Placeholder className="h-[640px] lg:h-[440px]" label="stack.json" />}>
      <SkillsIDEImpl />
    </DevOnly>
  );
}

export function LazyTerminal({ className }: { className: string }) {
  return (
    <div className={className}>
      <DevOnly fallback={<Placeholder className="h-full" label="terminal" />}>
        <TerminalImpl className="h-full" />
      </DevOnly>
    </div>
  );
}
