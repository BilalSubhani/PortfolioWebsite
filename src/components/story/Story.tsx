import Link from 'next/link';
import { LuArrowDown, LuArrowRight, LuArrowUpRight } from 'react-icons/lu';
import { profile, socials } from '@/content/profile';
import { type Chapter, chapters, epilogue, prologue, type StoryBeat, storyTools } from '@/content/story';
import { formatDownloads, monthlyDownloads } from '@/lib/npm';
import ContactForm from '../contact/ContactForm';
import SocialIcon from '../ui/SocialIcon';
import StoryLabLink from './StoryLabLink';
import StoryNumber from './StoryNumber';
import StoryPortrait from './StoryPortrait';
import StoryRail from './StoryRail';

// The Story mode: one long read in chapters. Serif, one column, one idea per screen,
// numbers you scroll through instead of stat grids. Only shown when html[data-role=plain].
export default function Story() {
  return (
    <div className="mode-story">
      <StoryRail />
      <Prologue />
      {chapters.map((c) => (
        <ChapterSection key={c.id} chapter={c} />
      ))}
      <Epilogue />
      <StoryContact />
    </div>
  );
}

// Shared measure: a margin column for chapter labels, then a reading column.
const GRID = 'grid gap-x-12 gap-y-6 md:grid-cols-[9rem_minmax(0,1fr)] lg:grid-cols-[11rem_minmax(0,1fr)]';
const COLUMN = 'md:col-start-2 max-w-[38rem]';
const PROSE = 'font-serif text-[1.2rem] leading-[1.7] sm:text-[1.3rem]';

// The first screen animates in with CSS alone: it must never wait for JavaScript to load.
function Prologue() {
  return (
    <section id="story-prologue" data-anchor="home" aria-labelledby="story-title" className="relative flex min-h-[100svh] items-end pt-32 pb-16 sm:pb-24">
      <div className="container-x grid items-end gap-12 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:gap-20">
        <div>
          <p className="story-in font-serif text-base text-accent italic" style={{ '--d': '0.00s' } as React.CSSProperties}>
            {prologue.kicker}
          </p>
          <h1 id="story-title" className="story-in mt-4 font-serif text-[clamp(3.25rem,10vw,8.5rem)] leading-[0.92] font-normal tracking-[-0.04em]" style={{ '--d': '0.09s' } as React.CSSProperties}>
            {prologue.title}
          </h1>
          <p className="story-in mt-8 max-w-[22ch] font-serif text-[clamp(1.6rem,3.4vw,2.6rem)] leading-[1.15] tracking-[-0.01em] italic" style={{ '--d': '0.18s' } as React.CSSProperties}>
            {prologue.lede}
          </p>
          <p className="story-in mt-6 max-w-[34rem] font-serif text-[1.2rem] leading-relaxed text-muted" style={{ '--d': '0.27s' } as React.CSSProperties}>
            {prologue.standfirst}
          </p>
          <a href="#story-beginnings" className="story-in mt-10 inline-flex items-center gap-2 font-serif text-lg text-accent italic" style={{ '--d': '0.36s' } as React.CSSProperties}>
            {prologue.begin} <LuArrowDown className="h-4 w-4 animate-bounce" />
          </a>
        </div>
        <div style={{ '--d': '0.45s' } as React.CSSProperties} data-perch className="story-in mx-auto w-full max-w-[15rem] sm:max-w-[22rem] lg:mx-0 lg:justify-self-end">
          <StoryPortrait />
        </div>
      </div>
    </section>
  );
}

function ChapterSection({ chapter: c }: { chapter: Chapter }) {
  const firstP = c.beats.findIndex((b) => b.kind === 'p');
  return (
    <section id={c.id} data-anchor={c.anchor} aria-labelledby={`${c.id}-title`} className="story-chapter py-[14vh] sm:py-[18vh]">
      <div className="container-x">
        <header className={GRID}>
          <p className="font-sans text-xs leading-relaxed text-muted md:pt-5" data-reveal="fade">
            <span className="block font-serif text-base text-accent italic">{c.number}</span>
            {c.when}
          </p>
          <h2 id={`${c.id}-title`} className="max-w-[16ch] font-serif text-[clamp(2.6rem,7vw,5.75rem)] leading-[0.98] font-normal tracking-[-0.035em]" data-reveal>
            {c.title}
          </h2>
        </header>
        <div className={`mt-12 sm:mt-16 ${GRID}`}>
          <div className={COLUMN}>
            {c.beats.map((b, i) => (
              <Beat key={i} beat={b} dropCap={i === firstP} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Beat({ beat: b, dropCap }: { beat: StoryBeat; dropCap: boolean }) {
  switch (b.kind) {
    case 'p':
      return (
        <p
          className={`${PROSE} mb-6 ${dropCap ? 'first-letter:float-left first-letter:mt-[0.06em] first-letter:mr-3 first-letter:text-[4.1em] first-letter:leading-[0.78] first-letter:text-accent' : ''}`}
          data-reveal
        >
          {b.text}
        </p>
      );
    case 'count':
    case 'shrink':
      return <StoryNumber kind={b.kind} from={b.from} to={b.to} unit={b.unit} caption={b.caption} />;
    case 'figures':
      return (
        <dl className={`my-12 grid gap-x-8 gap-y-8 border-t border-line pt-8 ${b.items.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`} data-reveal>
          {b.items.map((f) => (
            <div key={f.label}>
              <dt className="sr-only">{f.label}</dt>
              <dd className="font-serif text-[clamp(2.75rem,6vw,4rem)] leading-none tracking-[-0.03em] text-accent tabular-nums">{f.value}</dd>
              <dd className="mt-3 max-w-[18rem] font-serif text-base leading-snug text-muted">{f.label}</dd>
            </div>
          ))}
        </dl>
      );
    case 'labLink':
      return <StoryLabLink text={b.text} />;
    case 'tools':
      return <StoryToolList />;
  }
}

function Epilogue() {
  return (
    <section id={epilogue.id} data-anchor={epilogue.anchor} aria-labelledby="story-next-title" className="story-chapter py-[14vh] sm:py-[18vh]">
      <div className="container-x">
        <div className="mx-auto max-w-[44rem] text-center">
          <p className="font-serif text-base text-accent italic" data-reveal="fade">
            {epilogue.number}
          </p>
          <h2 id="story-next-title" className="mt-4 font-serif text-[clamp(2.6rem,7vw,5.75rem)] leading-[0.98] font-normal tracking-[-0.035em]" data-reveal>
            {epilogue.title}
          </h2>
          {epilogue.paragraphs.map((t) => (
            <p key={t} className={`${PROSE} mt-8`} data-reveal>
              {t}
            </p>
          ))}
          <p className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 font-serif text-lg" data-reveal>
            <a href="#story-contact" className="text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent">
              Write to me
            </a>
            <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 italic hover:text-accent">
              Or read the résumé <LuArrowUpRight className="h-4 w-4" />
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}

// The Story's contact section; on /contact it's the page itself (h1), shown at once
// rather than revealed on scroll (it's the first screen there).
export function StoryContact({ page = false }: { page?: boolean }) {
  const Heading = page ? 'h1' : 'h2';
  return (
    <section id="story-contact" data-anchor="contact" aria-labelledby="story-contact-title" className="py-[12vh] sm:py-[16vh]">
      <div className="container-x grid gap-14 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
        <div>
          <Heading id="story-contact-title" className="font-serif text-[clamp(2.6rem,6vw,4.75rem)] leading-[0.98] font-normal tracking-[-0.035em]" data-reveal={page ? undefined : ''}>
            Say hello.
          </Heading>
          <p className="mt-5 max-w-[26rem] font-serif text-[1.2rem] leading-relaxed text-muted" data-reveal={page ? undefined : ''}>
            Tell me what you’re working on, and where I could help.
          </p>
          <ul className="mt-10 border-t border-line" data-reveal={page ? undefined : ''}>
            {socials.map((s) => (
              <li key={s.key} className="border-b border-line" data-perch>
                <a
                  href={s.href}
                  {...(s.href.startsWith('http') && { target: '_blank', rel: 'noopener noreferrer' })}
                  className="group flex items-center justify-between gap-4 py-4"
                >
                  <span className="flex items-center gap-4">
                    <SocialIcon name={s.key} className="h-4 w-4 text-muted transition-colors group-hover:text-accent" />
                    <span className="font-serif text-lg">{s.label}</span>
                  </span>
                  <span className="truncate font-sans text-sm text-muted transition-colors group-hover:text-accent">{s.handle}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div data-reveal={page ? undefined : ''}>
          <ContactForm idPrefix="story-" />
        </div>
      </div>
    </section>
  );
}

// The tools as an editorial list (chapter six, and the /projects page in the Story).
export async function StoryToolList({ items = storyTools }: { items?: typeof storyTools }) {
  const downloads = await monthlyDownloads();
  return (
    <ul className="my-10 border-t border-line">
      {items.map((p) => (
        <li key={p.slug} className="border-b border-line" data-reveal>
          <Link href={`/projects/${p.slug}`} className="group grid gap-2 py-7 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-baseline sm:gap-8">
            <span>
              <span className="block font-serif text-[1.6rem] leading-tight italic transition-colors group-hover:text-accent">{p.title}</span>
              <span className="mt-2 block font-serif text-[1.1rem] leading-relaxed text-muted">{p.summaryPlain}</span>
              {downloads[p.slug] != null && (
                <span className="mt-2 block font-sans text-xs text-muted">Downloaded {formatDownloads(downloads[p.slug]!)} times a month</span>
              )}
            </span>
            <span className="inline-flex items-center gap-1.5 font-sans text-xs text-muted transition-colors group-hover:text-accent">
              Read more <LuArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
