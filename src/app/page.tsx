import Story from '@/components/story/Story';
import System from '@/components/system/System';
import JsonLd from '@/components/ui/JsonLd';
import { homeJsonLd } from '@/lib/seo';

// Statically generated at build time (SSG); interactive parts hydrate on the client.
// Both modes are in the HTML (crawlers read both); CSS keyed on html[data-role] shows one,
// set before first paint by the boot script. The System's heavy parts load on demand.
export const dynamic = 'force-static';

export default function HomePage() {
  return (
    <>
      <JsonLd data={homeJsonLd()} />
      <System />
      <Story />
    </>
  );
}
