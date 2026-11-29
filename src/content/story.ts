// The Story mode script: the same facts as the rest of the site (resume-backed), told in
// first person, in order, without jargon. Edit freely, but keep every number true.
//
// `anchor` ties a chapter to the System mode's section ids (space-separated), so switching
// modes keeps the visitor's place and the nav can jump to the right chapter.

import { experiences, sidequests } from './experience';
import { profile } from './profile';
import { projects } from './projects';

export type StoryBeat =
  | { kind: 'p'; text: string }
  | { kind: 'count'; from: number; to: number; unit: string; caption: string }
  | { kind: 'shrink'; from: number; to: number; unit: string; caption: string }
  | { kind: 'figures'; items: { value: string; label: string }[] }
  | { kind: 'labLink'; text: string }
  | { kind: 'tools' };

export interface Chapter {
  id: string;
  anchor?: string;
  number: string; // shown as "Chapter one"
  when: string;
  title: string;
  beats: StoryBeat[];
}

const clearWave = experiences.find((e) => e.id === 'clear-wave')!;
const techHype = experiences.find((e) => e.id === 'tech-hype')!;
const pureLogics = sidequests.find((s) => s.id === 'purelogics')!;

export const prologue = {
  kicker: 'A short story, in six chapters',
  title: profile.name,
  lede: 'I build software that keeps working when everybody shows up at once.',
  standfirst: `I’m a software engineer in ${profile.location.split(',')[0]}, and I lead a team of six. This is how I got here, told without the jargon.`,
  begin: 'Begin',
};

export const chapters: Chapter[] = [
  {
    id: 'story-beginnings',
    anchor: 'about',
    number: 'Chapter one',
    when: '2018 – 2023',
    title: 'Wires before code',
    beats: [
      {
        kind: 'p',
        text: `I studied Electrical Engineering at ${profile.education.school.replace(', Lahore', '')} in Lahore, from 2019 to 2023, and specialised in computer engineering. It’s where I learned to think in systems: how the parts connect, and which one gives way first.`,
      },
      {
        kind: 'p',
        text: 'Before and during university I also worked in marketing. I ran social media campaigns, looked after pages for more than ten clients, and helped one client’s YouTube channel pass 10,000 subscribers. That taught me something engineering school didn’t: people decide in seconds whether something is worth their time.',
      },
    ],
  },
  {
    id: 'story-switch',
    anchor: 'experience',
    number: 'Chapter two',
    when: '2023 – 2025',
    title: 'Switching tracks',
    beats: [
      {
        kind: 'p',
        text: `After graduating I moved into software. I trained as a web developer at ${pureLogics.org} and built an online shop, with products and orders, from scratch.`,
      },
      {
        kind: 'p',
        text: `In 2024 I joined ${techHype.company} as an intern and became a junior developer. I helped launch the Pakistan Food Portal and ended up leading its data team. I also built online stores and store apps on Shopify, and features for the company’s own HR software.`,
      },
      {
        kind: 'figures',
        items: [
          { value: '2,000+', label: 'restaurants listed on the Food Portal in six months' },
          { value: '5', label: 'online-store designs, plus 2 store apps' },
        ],
      },
    ],
  },
  {
    id: 'story-crash',
    anchor: 'lab reasons',
    number: 'Chapter three',
    when: '2025',
    title: 'Fifty a second',
    beats: [
      {
        kind: 'p',
        text: `In July 2025 I joined ${clearWave.company.replace(' Information Technologies', '')}, which makes customer-support software used by more than 500 people.`,
      },
      {
        kind: 'p',
        text: 'The part that receives support requests had a limit nobody liked: at around fifty requests a second, it fell over. On a busy day, fifty is not many.',
      },
      {
        kind: 'p',
        text: 'So I rebuilt it to take requests in line, like a queue at a counter, instead of all at once. Nothing gets dropped. Everything just waits its turn for a fraction of a second.',
      },
      { kind: 'count', from: 50, to: 16000, unit: 'requests a second', caption: 'In bursts, without crashing.' },
      {
        kind: 'p',
        text: 'While I was in there, I fixed the reports too. They used to take more than twenty seconds to open.',
      },
      { kind: 'shrink', from: 20, to: 0.25, unit: 'seconds', caption: 'Now they open in a quarter of a second.' },
      { kind: 'labLink', text: 'Want to see it happen? The System side of this site has a lab where you can crash a server, then fix it with a queue.' },
    ],
  },
  {
    id: 'story-voice',
    anchor: 'skills',
    number: 'Chapter four',
    when: '2025 – now',
    title: 'Teaching a computer to answer the phone',
    beats: [
      {
        kind: 'p',
        text: 'Clear Wave also needed an AI agent that can hold real phone calls. When I started on it, one server could handle about twenty calls at the same time.',
      },
      { kind: 'count', from: 20, to: 250, unit: 'calls at once', caption: 'On the same server.' },
      {
        kind: 'p',
        text: 'Then came the bills. Paying a service for the AI’s voice was expensive, so I ran our own voice model instead. And most calls don’t need an AI to think at all, so it now only steps in where it actually helps.',
      },
      {
        kind: 'figures',
        items: [
          { value: '−70%', label: 'on speech costs, by running our own AI voice' },
          { value: '−90%', label: 'on outgoing calls, by using AI only where it helps' },
        ],
      },
    ],
  },
  {
    id: 'story-team',
    number: 'Chapter five',
    when: 'Today',
    title: 'Six people',
    beats: [
      {
        kind: 'p',
        text: 'Today I lead a team of six developers. I’m responsible for how our platform is built, and for fixing it when something breaks.',
      },
      {
        kind: 'p',
        text: 'Along the way I’ve trained more than ten junior developers and interviewed over fifty candidates. A lot of the job now is making sure the people around me can do their best work.',
      },
      {
        kind: 'figures',
        items: [
          { value: '6', label: 'developers on my team' },
          { value: '10+', label: 'junior developers trained' },
          { value: '50+', label: 'candidates interviewed' },
        ],
      },
    ],
  },
  {
    id: 'story-tools',
    anchor: 'work',
    number: 'Chapter six',
    when: 'On the side',
    title: 'Things I gave away',
    beats: [
      {
        kind: 'p',
        text: 'Some problems come up so often that I packaged my fixes and published them, free, for any developer to use.',
      },
      { kind: 'tools' },
    ],
  },
];

export const epilogue = {
  id: 'story-next',
  anchor: 'faq',
  number: 'Epilogue',
  title: 'What’s next',
  paragraphs: [
    `I’m based in ${profile.location} and open to remote work: a full-time role, freelance projects, or a collaboration. I work comfortably in English (IELTS 8.0).`,
    'If your software needs to hold up when it gets busy, or your AI bill needs to come down, I’d like to hear about it.',
  ],
};

export const storyTools = projects.filter((p) => p.category === 'Open source');

// Short chapter labels for the nav in Story mode (ids resolve through `anchor` or `id`).
// `mark` is the chapter's real number, so the Contents menu never misnumbers a chapter.
export const storyNav = [
  { id: 'about', label: 'Beginnings', mark: 'I' },
  { id: 'lab', label: 'The crash', mark: 'III' },
  { id: 'skills', label: 'The voice', mark: 'IV' },
  { id: 'story-team', label: 'The team', mark: 'V' },
  { id: 'work', label: 'The tools', mark: 'VI' },
  { id: 'contact', label: 'Say hello', mark: '—' },
];
