import Link from 'next/link';
import { quotes } from '@/content/misc';
import { profile, socials } from '@/content/profile';
import QuoteRotator from './QuoteRotator';

const year = new Date().getFullYear();
const github = socials.find((s) => s.key === 'github')!;

// Each mode signs off in its own voice: the System logs out of a shell (with a fortune),
// the Story closes like a book (with a colophon).
export default function Footer() {
  return (
    <>
      <SystemFooter />
      <StoryFooter />
    </>
  );
}

function SystemFooter() {
  const files = [
    { label: 'llms.txt', href: '/llms.txt' },
    { label: 'ard.json', href: '/.well-known/ard.json' },
    { label: 'sitemap.xml', href: '/sitemap.xml' },
    { label: 'resume.pdf', href: profile.resumeUrl },
  ];
  return (
    <footer className="dev-only border-t border-line font-mono text-[13px]">
      <div className="container-x py-14 sm:py-16">
        <p className="text-muted">
          <span className="text-accent">guest@bilal</span>:~$ fortune
        </p>
        <QuoteRotator
          quotes={quotes}
          className="mt-3 min-h-[5.5rem] max-w-3xl sm:min-h-[4.5rem]"
          textClassName="font-mono text-[15px] leading-relaxed text-fg sm:text-base"
          authorClassName="mt-2 font-mono text-xs text-muted"
        />
        <div className="mt-10 grid gap-8 sm:grid-cols-[minmax(0,1fr)_auto]">
          <div>
            <p className="text-muted">
              <span className="text-accent">guest@bilal</span>:~$ ls ~/public
            </p>
            <ul className="mt-1 flex flex-wrap gap-x-5">
              {files.map((f) => (
                <li key={f.label}>
                  <a href={f.href} className="inline-block py-2 text-fg underline decoration-line underline-offset-4 hover:text-accent hover:decoration-accent">
                    {f.label}
                  </a>
                </li>
              ))}
              <li>
                <Link href="/projects" className="inline-block py-2 text-fg underline decoration-line underline-offset-4 hover:text-accent hover:decoration-accent">
                  projects/
                </Link>
              </li>
            </ul>
          </div>
          <ul className="flex flex-wrap gap-x-5 sm:justify-end sm:self-end">
            {socials.map((s) => (
              <li key={s.key}>
                <a
                  href={s.href}
                  {...(s.href.startsWith('http') && { target: '_blank', rel: 'noopener noreferrer' })}
                  className="inline-block py-2 text-muted hover:text-accent"
                >
                  {s.label.toLowerCase()}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-10 border-t border-line pt-5 text-xs text-muted">
          <span className="text-accent">guest@bilal</span>:~$ exit · logout · © {year} {profile.name.toLowerCase()} · next.js, gsap, lenis ·{' '}
          <a href={`${github.href}/PortfolioWebsite`} target="_blank" rel="noopener noreferrer" className="hover:text-accent">
            source
          </a>
        </p>
      </div>
    </footer>
  );
}

function StoryFooter() {
  return (
    <footer className="story-only border-t border-line font-serif">
      <div className="container-x py-20 text-center sm:py-24">
        <p className="text-sm tracking-[0.3em] text-muted uppercase">Fin</p>
        <QuoteRotator
          quotes={quotes}
          className="mx-auto mt-10 min-h-[8rem] max-w-3xl"
          textClassName="text-[clamp(1.4rem,3vw,2.1rem)] leading-snug italic text-balance"
          authorClassName="mt-4 text-sm text-muted"
        />
        <p className="mx-auto mt-14 max-w-md text-base leading-relaxed text-muted">
          Set in Newsreader and IBM Plex. Written and built in {profile.location.split(',')[0]} by {profile.name}.
        </p>
        <p className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-base">
          <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer" className="text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent">
            Résumé
          </a>
          <a href={`mailto:${profile.email}`} className="hover:text-accent">
            Email
          </a>
          <Link href="/projects" className="hover:text-accent">
            All projects
          </Link>
        </p>
        <p className="mt-10 font-sans text-xs text-muted">© {year}</p>
      </div>
    </footer>
  );
}
