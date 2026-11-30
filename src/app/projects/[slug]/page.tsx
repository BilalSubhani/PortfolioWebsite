import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { LuArrowLeft, LuArrowRight, LuArrowUpRight } from 'react-icons/lu';
import JsonLd from '@/components/ui/JsonLd';
import { profile } from '@/content/profile';
import { getProject, type Project, projects } from '@/content/projects';
import { formatDownloads, monthlyDownloads } from '@/lib/npm';
import { projectJsonLd } from '@/lib/seo';

// Every case study is pre-rendered at build time (SSG); unknown slugs 404.
export const dynamicParams = false;
export const generateStaticParams = () => projects.map((p) => ({ slug: p.slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) return {};
  return {
    title: `${p.title} — case study`,
    description: p.summary,
    alternates: { canonical: `/projects/${p.slug}` },
    openGraph: { type: 'article', url: `/projects/${p.slug}`, title: `${p.title} · ${profile.name}`, description: p.summary },
    twitter: { card: 'summary_large_image', title: p.title, description: p.summary },
  };
}

const linksFor = (p: Project) =>
  [
    p.links.npm && { href: p.links.npm, label: 'npm' },
    p.links.github && { href: p.links.github, label: 'github' },
    p.links.live && { href: p.links.live, label: 'live site' },
  ].filter(Boolean) as { href: string; label: string }[];

// One page, two voices: the System reads it as a repository README, the Story as a
// short article. CSS shows the one for the visitor's mode.
export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) notFound();
  const next = projects[(projects.indexOf(p) + 1) % projects.length];
  const downloads = (await monthlyDownloads())[p.slug] ?? null;
  return (
    <>
      <JsonLd data={projectJsonLd(p)} />
      <SystemReadme p={p} next={next} downloads={downloads} />
      <StoryArticle p={p} next={next} downloads={downloads} />
    </>
  );
}

function SystemReadme({ p, next, downloads }: { p: Project; next: Project; downloads: number | null }) {
  const cs = p.caseStudy;
  const h2 = 'mt-12 font-mono text-sm font-medium text-fg';
  return (
    <article className="mode-dev pt-11" aria-labelledby="readme-title">
      <div className="container-x border-t border-line py-16 sm:py-20">
        <nav aria-label="Breadcrumb" className="font-mono text-xs text-muted">
          <ol className="flex flex-wrap items-center gap-1">
            <li>
              <Link href="/" className="hover:text-accent">
                ~
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href="/projects" className="hover:text-accent">
                projects
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-fg">{p.slug}</li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-accent">
              README.md
            </li>
          </ol>
        </nav>

        <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-16">
          <div className="min-w-0 max-w-3xl">
            <p className="font-mono text-xs text-muted"># README.md</p>
            <h1 id="readme-title" className="mt-3 text-[clamp(2.4rem,6vw,4.25rem)] leading-[1] font-semibold tracking-[-0.03em] break-words">
              {p.title}
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-muted">{p.summary}</p>

            <h2 className={h2}>## problem</h2>
            <p className="mt-3 leading-relaxed text-muted sm:text-[17px]">{cs.problem}</p>
            <h2 className={h2}>## approach</h2>
            <p className="mt-3 leading-relaxed text-muted sm:text-[17px]">{cs.approach}</p>
            <h2 className={h2}>## features</h2>
            <ul className="mt-3 space-y-2 font-mono text-[13px]">
              {cs.features.map((f) => (
                <li key={f}>
                  <span className="text-accent">-</span> {f}
                </li>
              ))}
            </ul>
            {p.packages && (
              <>
                <h2 className={h2}>## packages</h2>
                <ul className="mt-3 space-y-2 font-mono text-[13px]">
                  {p.packages.map((pkg) => (
                    <li key={pkg.name}>
                      <a href={pkg.npm} target="_blank" rel="noopener noreferrer" className="text-fg underline decoration-line underline-offset-4 hover:text-accent hover:decoration-accent">
                        {pkg.name}
                      </a>{' '}
                      <span className="text-muted">· {pkg.note}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>

          <aside className="self-start border border-line bg-surface/70 font-mono text-[13px] lg:sticky lg:top-20">
            <dl>
              {(
                [
                  ['status', p.status.toLowerCase()],
                  ...(downloads != null ? [['downloads', `${formatDownloads(downloads)} monthly, on npm`]] : []),
                  ['type', p.category.toLowerCase()],
                  ['stack', p.stack.join(' · ')],
                  ['role', cs.role],
                ] as [string, string][]
              ).map(([k, v]) => (
                <div key={k} className="border-b border-line/60 px-4 py-3 last:border-b-0">
                  <dt className="text-muted">{k}</dt>
                  <dd className="mt-1 leading-relaxed text-fg">{v}</dd>
                </div>
              ))}
            </dl>
            <ul className="border-t border-line px-4 py-3">
              {linksFor(p).map((l) => (
                <li key={l.href}>
                  <a href={l.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 py-1 text-fg hover:text-accent">
                    {l.label} <LuArrowUpRight className="h-3.5 w-3.5 text-muted" />
                  </a>
                </li>
              ))}
            </ul>
          </aside>
        </div>

        <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6 font-mono text-sm">
          <Link href="/projects" className="inline-flex items-center gap-2 text-muted hover:text-accent">
            <LuArrowLeft className="h-4 w-4" /> cd ..
          </Link>
          <Link href={`/projects/${next.slug}`} className="inline-flex items-center gap-2 text-fg hover:text-accent">
            cd ../{next.slug} <LuArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}

function StoryArticle({ p, next, downloads }: { p: Project; next: Project; downloads: number | null }) {
  const cs = p.caseStudy;
  const h2 = 'mt-14 font-serif text-[1.9rem] leading-tight font-normal tracking-[-0.02em]';
  const prose = 'mt-4 font-serif text-[1.2rem] leading-[1.7] sm:text-[1.3rem]';
  return (
    <article className="mode-story pt-16" aria-labelledby="article-title">
      <div className="container-x py-[10vh] sm:py-[12vh]">
        <div className="mx-auto max-w-[40rem]">
          <Link href="/projects" className="inline-flex items-center gap-2 font-serif text-base text-muted italic hover:text-accent">
            <LuArrowLeft className="h-4 w-4" /> All the tools
          </Link>
          <p className="mt-12 font-serif text-base text-accent italic">{p.category === 'Open source' ? 'A free tool I made' : 'A website I made'}</p>
          <h1 id="article-title" className="mt-3 font-serif text-[clamp(2.75rem,7vw,5rem)] leading-[1] font-normal tracking-[-0.035em] break-words">
            {p.title}
          </h1>
          <p className="mt-6 font-serif text-[1.45rem] leading-snug text-muted italic">{p.summaryPlain}</p>
          {downloads != null && <p className="mt-4 font-sans text-sm text-muted">Downloaded {formatDownloads(downloads)} times a month.</p>}

          <h2 className={h2}>The problem</h2>
          <p className={prose}>{cs.problem}</p>
          <h2 className={h2}>How it works</h2>
          <p className={prose}>{cs.approach}</p>
          <h2 className={h2}>What it does</h2>
          <ul className="mt-4 space-y-3 font-serif text-[1.2rem] leading-relaxed sm:text-[1.3rem]">
            {cs.features.map((f) => (
              <li key={f} className="flex gap-4">
                <span aria-hidden="true" className="text-accent">
                  —
                </span>
                {f}
              </li>
            ))}
          </ul>
          {p.packages && (
            <>
              <h2 className={h2}>The pieces</h2>
              <p className={prose}>It comes as {p.packages.length} packages that work together:</p>
              <ul className="mt-4 space-y-3 font-serif text-[1.2rem] leading-relaxed sm:text-[1.3rem]">
                {p.packages.map((pkg) => (
                  <li key={pkg.name} className="flex flex-wrap gap-x-3">
                    <a href={pkg.npm} target="_blank" rel="noopener noreferrer" className="italic text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent">
                      {pkg.name}
                    </a>
                    <span className="text-muted">{pkg.note}</span>
                  </li>
                ))}
              </ul>
            </>
          )}

          <p className="mt-12 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-6 font-serif text-lg">
            {linksFor(p).map((l) => (
              <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent">
                {l.label === 'npm' ? 'See it on npm' : l.label === 'github' ? 'Read the source' : 'Visit the site'} <LuArrowUpRight className="h-4 w-4" />
              </a>
            ))}
          </p>

          <Link href={`/projects/${next.slug}`} className="group mt-16 block border-t border-line pt-8">
            <span className="block font-serif text-sm text-muted italic">Next</span>
            <span className="mt-1 block font-serif text-[2rem] leading-tight transition-colors group-hover:text-accent">{next.title}</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
