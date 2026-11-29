// Content specific to the System mode's layout. Every number restates resume facts that
// already live in profile.ts / experience.ts; keep them in step.

// README status table: what changed, before → after.
export const metrics = [
  { system: 'ticket intake', before: '50 req/s', after: '16,000 req/s', delta: '320×' },
  { system: 'voice agent', before: '20 calls', after: '250 calls', delta: '12.5×' },
  { system: 'report load', before: '20+ s', after: '250 ms', delta: '80×' },
  { system: 'speech cost', before: '100%', after: '30%', delta: '−70%' },
  { system: 'outbound cost', before: '100%', after: '10%', delta: '−90%' },
];

// issues/: a label per reason (same order as `reasons` in profile.ts).
export const issueLabels = ['perf', 'cost', 'ai', 'lead'];

// Where the System's sections live, as paths in the status bar.
export const paths: Record<string, string> = {
  home: 'README.md',
  about: 'whoami',
  reasons: 'issues/',
  lab: 'lab/',
  skills: 'stack.json',
  work: 'repos/',
  experience: 'git log',
  faq: 'man bilal',
  contact: 'contact.sh',
};

// Stable short "commit hashes" for the git-log view, derived from the entry id.
export function shortHash(id: string) {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  return (h >>> 0).toString(16).padStart(8, '0').slice(0, 7);
}
