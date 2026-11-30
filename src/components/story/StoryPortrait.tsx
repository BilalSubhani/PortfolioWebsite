import { profile } from '@/content/profile';
import { cn } from '@/lib/cn';

// The photo slot. With profile.photo set it shows the portrait; until then, a monogram
// plate in the same frame, so the layout never changes when the photo arrives.
export default function StoryPortrait({ className, caption = true }: { className?: string; caption?: boolean }) {
  const photo = profile.photo;
  return (
    <figure className={cn('story-portrait', className)}>
      <div className="relative aspect-[4/5] overflow-hidden rounded-[2px] bg-surface-2 shadow-[0_30px_60px_-30px_var(--sheet-shadow)]">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} className="h-full w-full object-cover object-[50%_35%]" />
        ) : (
          <div className="grid h-full w-full place-items-center" aria-hidden="true">
            <span className="font-serif text-[clamp(4rem,9vw,7rem)] leading-none tracking-[-0.04em] text-muted/50 italic">
              {profile.initials.split('').join('.')}.
            </span>
          </div>
        )}
        <span aria-hidden="true" className="pointer-events-none absolute inset-3 border border-fg/10" />
      </div>
      {caption && (
        <figcaption className="mt-3 flex justify-between gap-4 font-sans text-xs text-muted">
          <span>{profile.name}</span>
          <span>Based in {profile.location.split(',')[0]}</span>
        </figcaption>
      )}
    </figure>
  );
}
