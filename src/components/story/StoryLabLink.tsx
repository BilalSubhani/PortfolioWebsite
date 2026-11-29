'use client';

import { LuArrowRight } from 'react-icons/lu';
import { scrollToId } from '@/lib/scroll';
import { switchRole } from '../layout/RolePicker';

// Hands the reader over to the System side, straight to the Load Lab. The mode switch
// already lands on the lab (this chapter is anchored to it); the scroll squares it up.
export default function StoryLabLink({ text }: { text: string }) {
  return (
    <aside className="my-12 border-l-2 border-accent pl-6">
      <p className="font-serif text-[1.15rem] leading-relaxed text-muted italic">{text}</p>
      <button
        type="button"
        onClick={() => {
          switchRole('dev');
          setTimeout(() => scrollToId('lab'), 750);
        }}
        className="mt-3 inline-flex items-center gap-2 font-serif text-lg text-accent underline decoration-accent/40 underline-offset-4 transition-colors hover:decoration-accent"
      >
        Take me to the lab <LuArrowRight className="h-4 w-4" />
      </button>
    </aside>
  );
}
