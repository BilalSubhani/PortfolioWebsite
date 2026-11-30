import type { Metadata } from 'next';
import { StoryToolList } from '@/components/story/Story';
import Panel from '@/components/system/Panel';
import { RepoGrid } from '@/components/system/Sections';
import JsonLd from '@/components/ui/JsonLd';
import { profile, SITE_URL } from '@/content/profile';
import { projects } from '@/content/projects';
import { breadcrumbs } from '@/lib/seo';

export const dynamic = 'force-static';

export const metadata: Metadata = {
  title: 'Projects',
  description: `Open-source npm packages and projects by ${profile.name}: the @live-tabs family, verlux, envcanary, currency-icon-map and this portfolio.`,
  alternates: { canonical: '/projects' },
  openGraph: { url: '/projects', title: `Projects · ${profile.name}` },
};

// One page, two voices: CSS shows the one for the visitor's mode.
export default function ProjectsPage() {
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'ItemList',
              name: `Projects by ${profile.name}`,
              itemListElement: projects.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE_URL}/projects/${p.slug}`, name: p.title })),
            },
            breadcrumbs([
              { name: 'Home', path: '' },
              { name: 'Projects', path: '/projects' },
            ]),
          ],
        }}
      />

      <div className="mode-dev pt-11">
        <Panel
          id="projects"
          as="h1"
          path="~/projects"
          meta={`total ${projects.length}`}
          title="Things I’ve built and shipped."
          intro="Open-source packages I designed and published from scratch, and the site you’re on. Company and client work is in the git log on the homepage."
        >
          <RepoGrid headingLevel="h2" />
        </Panel>
      </div>

      <div className="mode-story pt-16">
        <section aria-labelledby="story-projects-title" className="py-[12vh] sm:py-[14vh]">
          <div className="container-x">
            <div className="max-w-[44rem]">
              <p className="font-serif text-base text-accent italic">The tools</p>
              <h1 id="story-projects-title" className="mt-4 font-serif text-[clamp(2.75rem,7vw,5.5rem)] leading-[0.98] font-normal tracking-[-0.035em]">
                Things I made and gave away
              </h1>
              <p className="mt-6 font-serif text-[1.25rem] leading-relaxed text-muted">
                Small, free tools for other developers, and the website you’re reading. Each one has a short write-up behind it.
              </p>
              <StoryToolList items={projects} />
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
