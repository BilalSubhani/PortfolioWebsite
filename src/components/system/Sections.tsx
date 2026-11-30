import Link from 'next/link';
import { LuArrowRight, LuArrowUpRight } from 'react-icons/lu';
import { experiences, sidequests } from '@/content/experience';
import { faq } from '@/content/misc';
import { profile, reasons, socials } from '@/content/profile';
import { projects } from '@/content/projects';
import { skillFiles } from '@/content/skills';
import { issueLabels, shortHash } from '@/content/system';
import { formatDownloads, monthlyDownloads } from '@/lib/npm';
import ContactForm from '../contact/ContactForm';
import SocialIcon from '../ui/SocialIcon';
import { LazyLoadLab, LazySkillsIDE } from './Lazy';
import Panel from './Panel';

// ---------- [1] whoami ----------
const languages = skillFiles.find((f) => f.file === 'languages.json')?.skills.map((s) => s.name) ?? [];
const facts: [string, string][] = [
  ['name', profile.name],
  ['role', 'Software Engineer, Team Lead'],
  ['company', profile.currentCompany],
  ['location', `${profile.location} (UTC+5)`],
  ['status', profile.availability.toLowerCase()],
  ['education', `${profile.education.degree}, ${profile.education.school} (${profile.education.period.replace(/\s/g, '')})`],
  ['english', profile.english],
  ['languages', languages.join(' · ')],
];

export function Whoami() {
  return (
    <Panel id="about" title="Most of my work is making things hold up under real load.">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
        <div className="space-y-5 text-base leading-relaxed text-muted sm:text-[17px]">
          <p>
            I studied Electrical Engineering at FAST NUCES, specialising in computer engineering, then moved into software through the MERN stack.
          </p>
          <p>
            At Tech Hype I went from intern to junior developer and helped launch the Pakistan Food Portal. At Clear Wave I now lead a team of six on a
            contact centre platform used by 500+ people, and build the company’s AI voice agent from the telephony layer up.
          </p>
          <p>Along the way I’ve published open-source npm packages, trained 10+ junior developers and sat on 50+ technical interviews.</p>
        </div>
        <dl className="self-start border border-line bg-surface/70 font-mono text-[13px]" data-perch>
          {facts.map(([k, v]) => (
            <div key={k} className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-4 border-b border-line/60 px-4 py-2.5 last:border-b-0">
              <dt className="text-muted">{k}</dt>
              <dd className="text-fg">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Panel>
  );
}

// ---------- issues/ ----------
export function Issues() {
  return (
    <Panel id="reasons" title="Problems I get hired to fix." intro="If one of these is open on your side, we should talk." meta={`${reasons.length} closed`}>
      <ol className="border-t border-line">
        {reasons.map((r, i) => (
          <li key={r.title} className="grid gap-4 border-b border-line py-6 sm:grid-cols-[3rem_minmax(0,1fr)_10rem] sm:gap-6" data-perch>
            <span className="font-mono text-sm text-muted">#{i + 1}</span>
            <div className="min-w-0">
              <h3 className="flex flex-wrap items-center gap-x-3 gap-y-1 text-lg font-medium">
                {r.title}
                <span className="border border-line px-1.5 py-px font-mono text-[11px] font-normal text-muted">{issueLabels[i]}</span>
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-normal text-ok">
                  <span className="h-1.5 w-1.5 rounded-full bg-ok" /> fixed
                </span>
              </h3>
              <p className="mt-2 max-w-2xl leading-relaxed text-muted">{r.body}</p>
            </div>
            <p className="sm:text-right">
              <span className="block font-mono text-3xl text-accent tabular-nums">{r.metric}</span>
              <span className="mt-1 block font-mono text-[11px] text-muted">{r.metricLabel}</span>
            </p>
          </li>
        ))}
      </ol>
      <a href="#contact" className="mt-8 inline-flex items-center gap-2 font-mono text-sm text-accent hover:underline">
        $ open a new issue <LuArrowRight className="h-4 w-4" />
      </a>
    </Panel>
  );
}

// ---------- [2] lab/ ----------
export function LabPanel() {
  return (
    <Panel
      id="lab"
      title="Try to break it."
      intro="Turn up the traffic and send a burst at the server until it falls over. Then put a queue in front of it, the way I rebuilt ticket intake at Clear Wave, and try again."
    >
      <LazyLoadLab />
      <p className="mt-4 max-w-3xl font-mono text-[11px] leading-relaxed text-muted sm:text-xs">
        // an illustration, not a benchmark. in production, ticket intake failed at 50 req/s when every request hit the app directly; rebuilt around
        RabbitMQ, it absorbs bursts of 16,000 req/s.
      </p>
    </Panel>
  );
}

// ---------- [3] stack.json ----------
export function StackPanel() {
  return (
    <Panel id="skills" title="The stack, with receipts." intro="Pick a file and a technology to see where I’ve actually used it. Every label is backed by real work.">
      <LazySkillsIDE />
    </Panel>
  );
}

// ---------- [4] repos/ ----------
export function Repos() {
  return (
    <Panel
      id="work"
      title="Open source, and the site you’re on."
      intro="Packages I designed and published from scratch, plus this portfolio. Client and company work is in the git log below."
      meta={
        <Link href="/projects" className="hover:text-accent">
          ls -la /projects →
        </Link>
      }
    >
      <RepoGrid />
    </Panel>
  );
}

// The projects as a grid of READMEs (homepage repos/ and the /projects page, where the
// page title is the h1, so cards are h2s).
export async function RepoGrid({ headingLevel = 'h3' }: { headingLevel?: 'h2' | 'h3' }) {
  const Title = headingLevel;
  const downloads = await monthlyDownloads();
  return (
    <ul className="grid gap-px border border-line bg-line sm:grid-cols-2">
      {projects.map((p, i) => {
        // An odd one out spans the row, so the grid never ends on an empty cell.
        const spans = projects.length % 2 === 1 && i === projects.length - 1;
        return (
          <li key={p.slug} className={`flex flex-col bg-bg p-5 transition-colors hover:bg-surface sm:p-6 ${spans ? 'sm:col-span-2' : ''}`} data-perch>
            <p className="flex items-center justify-between gap-4 font-mono text-[11px] text-muted">
              <span>~/{p.category === 'Open source' ? 'oss' : 'web'}/{p.slug}</span>
              <span className={p.status === 'Live' ? 'text-ok' : ''}>{p.status.toLowerCase()}</span>
            </p>
            <Title className="mt-4 text-xl font-semibold tracking-tight">
              <Link href={`/projects/${p.slug}`} className="hover:text-accent">
                {p.title}
              </Link>
            </Title>
            <p className="mt-2 flex-1 leading-relaxed text-muted">{p.summary}</p>
            {p.packages && (
              <ul className="mt-4 font-mono text-[11px] leading-relaxed text-muted" aria-label="Packages">
                {p.packages.map((pkg) => (
                  <li key={pkg.name}>
                    <span className="text-fg">{pkg.name}</span> · {pkg.note}
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-4 font-mono text-[11px] text-muted">{p.stack.join(' · ')}</p>
            {downloads[p.slug] != null && (
              <p className="mt-2 font-mono text-[11px] text-ok">↓ {formatDownloads(downloads[p.slug]!)} monthly downloads</p>
            )}
            <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 font-mono text-xs">
              <Link href={`/projects/${p.slug}`} className="inline-flex items-center gap-1 text-fg hover:text-accent">
                README <LuArrowRight className="h-3.5 w-3.5" />
              </Link>
              {(p.links.npm ?? p.links.github) && (
                <a href={p.links.npm ?? p.links.github} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-muted hover:text-accent">
                  {p.links.npm ? 'npm' : 'github'} <LuArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
            </p>
          </li>
        );
      })}
    </ul>
  );
}

// ---------- [5] git log ----------
function Commit({ hash, refs, date, title, body, wins, stack, small }: { hash: string; refs?: string; date: string; title: string; body: string; wins?: string[]; stack?: string[]; small?: boolean }) {
  return (
    <li className="relative grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-4 pb-12 last:pb-0" data-perch>
      <span aria-hidden="true" className="relative flex justify-center">
        <span className={`relative z-10 mt-1.5 h-2.5 w-2.5 rounded-full border-2 ${small ? 'border-muted bg-bg' : 'border-accent bg-accent'}`} />
      </span>
      <div className="min-w-0">
        <p className="font-mono text-xs">
          <span className="text-accent">commit {hash}</span>
          {refs && <span className="text-ok"> ({refs})</span>}
        </p>
        <p className="mt-0.5 font-mono text-xs text-muted">Date: {date}</p>
        <h3 className={small ? 'mt-3 text-base font-medium' : 'mt-3 text-xl font-semibold tracking-tight'}>{title}</h3>
        <p className="mt-2 max-w-2xl leading-relaxed text-muted">{body}</p>
        {wins && (
          <ul className="mt-3 space-y-1 font-mono text-[13px]">
            {wins.map((w) => (
              <li key={w}>
                <span className="text-ok">+</span> {w}
              </li>
            ))}
          </ul>
        )}
        {stack && <p className="mt-3 font-mono text-[11px] text-muted">stack: {stack.join(' ')}</p>}
      </div>
    </li>
  );
}

export function GitLog() {
  return (
    <Panel id="experience" title="Where I’ve been building." meta="--graph --oneline=false">
      <ol className="relative">
        <span aria-hidden="true" className="absolute top-2 bottom-2 left-[0.75rem] w-px -translate-x-1/2 bg-line" />
        {experiences.map((e, i) => (
          <Commit
            key={e.id}
            hash={shortHash(e.id)}
            refs={i === 0 ? `HEAD -> ${e.id}` : e.id}
            date={`${e.period} · ${e.location}`}
            title={`${e.role} · ${e.company}`}
            body={e.summary}
            wins={e.wins}
            stack={e.stack}
          />
        ))}
      </ol>
      <div id="side-quests" className="mt-12 scroll-mt-14">
        <p className="mb-8 font-mono text-xs text-muted">--- earlier: side quests, before full-time engineering ---</p>
        <ol className="relative">
          <span aria-hidden="true" className="absolute top-2 bottom-2 left-[0.75rem] w-px -translate-x-1/2 bg-line" />
          {sidequests.map((s) => (
            <Commit key={s.id} small hash={shortHash(s.id)} date={s.period} title={`${s.role} · ${s.org}`} body={s.note} />
          ))}
          <Commit
            small
            hash={shortHash('init')}
            refs="root"
            date={profile.education.period}
            title={`init: ${profile.education.degree} · ${profile.education.school}`}
            body={`${profile.education.detail}.`}
          />
        </ol>
      </div>
    </Panel>
  );
}

// ---------- man bilal ----------
export function ManPage() {
  return (
    <Panel id="faq" title="The short version." meta="BILAL(1)">
      <div className="max-w-3xl border border-line bg-surface/70 p-5 font-mono text-[13px] leading-relaxed sm:p-8">
        <p className="flex justify-between text-muted">
          <span>BILAL(1)</span>
          <span className="max-sm:hidden">Portfolio Manual</span>
          <span>BILAL(1)</span>
        </p>
        <h3 className="mt-6 font-mono text-sm font-medium text-fg">NAME</h3>
        <p className="mt-1 pl-6 text-muted">bilal — full-stack software engineer, team lead</p>
        <h3 className="mt-6 font-mono text-sm font-medium text-fg">SYNOPSIS</h3>
        <p className="mt-1 pl-6 text-muted">
          bilal [<span className="text-accent">--remote</span>] [<span className="text-accent">--freelance</span>] [
          <span className="text-accent">--collab</span>] <span className="text-fg">&lt;problem&gt;</span>
        </p>
        {faq.map((f) => (
          <div key={f.q}>
            <h3 className="mt-6 font-mono text-sm font-medium text-fg uppercase">{f.q.replace(/\?$/, '')}</h3>
            <p className="mt-1 pl-6 font-sans text-[15px] text-muted">{f.a}</p>
          </div>
        ))}
      </div>
    </Panel>
  );
}

// ---------- [6] contact.sh ----------
export function ContactPanel({ page = false }: { page?: boolean }) {
  return (
    <Panel id="contact" as={page ? 'h1' : 'h2'} path={page ? '~/contact.sh' : undefined} title="Open a ticket." intro="Hiring, freelance work or a collaboration: pick what it’s about and send it, or reach me directly.">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
        <div>
          <ul className="border-t border-line font-mono text-[13px]">
            {socials.map((s) => (
              <li key={s.key} className="border-b border-line" data-perch>
                <a
                  href={s.href}
                  {...(s.href.startsWith('http') && { target: '_blank', rel: 'noopener noreferrer' })}
                  className="group grid grid-cols-[1.25rem_6.5rem_minmax(0,1fr)] items-center gap-3 py-3 transition-colors hover:text-accent"
                >
                  <SocialIcon name={s.key} className="h-4 w-4 text-muted group-hover:text-accent" />
                  <span className="text-muted group-hover:text-accent">{s.label.toLowerCase()}</span>
                  <span className="truncate">{s.handle}</span>
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-6 font-mono text-xs text-muted">
            {profile.location.toLowerCase()} · {profile.availability.toLowerCase()}
          </p>
        </div>
        <ContactForm />
      </div>
    </Panel>
  );
}
