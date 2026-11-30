import Link from 'next/link';
import { LuArrowLeft } from 'react-icons/lu';

// A missing page, in each mode's voice: a failed `cd` for the System, a missing page of a
// book for the Story.
export default function NotFound() {
  return (
    <>
      <section className="mode-dev flex min-h-[80svh] items-center pt-11">
        <div className="container-x">
          <p className="font-mono text-xs text-muted">[404] ~/portfolio/?</p>
          <h1 className="mt-4 text-[clamp(2.5rem,8vw,5rem)] leading-none font-semibold tracking-[-0.03em]">Nothing lives here.</h1>
          <p className="mt-6 max-w-md font-mono text-sm text-muted">
            <span className="text-accent">guest@bilal:~$</span> cd this-page
            <br />
            <span className="text-err">cd: no such file or directory</span>
          </p>
          <Link href="/" className="btn-primary mt-10">
            <LuArrowLeft className="h-4 w-4" /> cd ~
          </Link>
        </div>
      </section>
      <section className="mode-story flex min-h-[80svh] items-center pt-16 font-serif">
        <div className="container-x max-w-[40rem] text-center">
          <p className="text-sm tracking-[0.3em] text-muted uppercase">Page 404</p>
          <h1 className="mt-6 text-[clamp(2.5rem,7vw,4.5rem)] leading-[1.02] font-normal tracking-[-0.03em]">This page seems to have been torn out.</h1>
          <p className="mt-6 text-[1.25rem] leading-relaxed text-muted italic">The story is still there, though.</p>
          <Link href="/" className="mt-10 inline-flex items-center gap-2 text-lg text-accent underline decoration-accent/40 underline-offset-4">
            <LuArrowLeft className="h-4 w-4" /> Back to the beginning
          </Link>
        </div>
      </section>
    </>
  );
}
