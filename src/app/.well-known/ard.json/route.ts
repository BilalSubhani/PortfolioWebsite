// /.well-known/ard.json — Agentic Resource Discovery (ARD v0.91) manifest, so AI agents and
// registries can find the machine-readable resources this site offers. Built from the same
// content files as llms.txt so it never drifts. Spec: https://agenticresourcediscovery.org/spec/
import { profile, SITE_URL } from '@/content/profile';

export const dynamic = 'force-static';

const publisher = new URL(SITE_URL).hostname;

export function GET() {
  const manifest = {
    specVersion: '0.91',
    entries: [
      {
        identifier: `urn:air:${publisher}:profile:llms`,
        displayName: `${profile.name}: profile for AI assistants`,
        type: 'text/markdown',
        url: `${SITE_URL}/llms.txt`,
        description: `Plain-text profile of ${profile.name}, ${profile.role.toLowerCase()} and team lead in ${profile.location}: experience, skills, projects, FAQ and contact details.`,
        tags: ['portfolio', 'profile', 'llms.txt'],
        representativeQueries: [
          `who is ${profile.name}`,
          `what has ${profile.name} built`,
          `how do I contact ${profile.name}`,
        ],
      },
      {
        identifier: `urn:air:${publisher}:profile:resume`,
        displayName: `${profile.name}: resume`,
        type: 'application/pdf',
        url: `${SITE_URL}${profile.resumeUrl}`,
        description: `${profile.name}'s resume (PDF).`,
        tags: ['resume', 'cv'],
        representativeQueries: [`${profile.name} resume`, `${profile.name} work experience and education`],
      },
    ],
  };
  return Response.json(manifest, { headers: { 'Cache-Control': 'public, max-age=3600' } });
}
