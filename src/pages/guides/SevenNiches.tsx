import { GuidePage, Icon, TrainingLoop } from './GuideShell';

/** /guide/7-niches: what Kevis's "7 fastest faceless niches before Feb 1" video (job 771d) promised in its
 *  comment-HEADSTART DM: "the exact breakdown of all 7 niches, including how to source or code video #1
 *  without editing". Niches, channels and numbers are his own script (format request 7abf, 12 Dec 2026).
 *  The "video #1" lines restate the format his script names for each niche; nothing else is added. */

const SOURCE = 'guide-7-niches';

const yt = (q: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;

const niches = [
  {
    n: 7,
    ic: 'car',
    h: 'Consumer price and car economics',
    chan: 'The Real Math',
    stats: ['170K views', '20-minute breakdowns', '$12–18 RPM'],
    why: 'Money-adjacent topics pay some of the best RPMs on YouTube, and a 20-minute breakdown stacks watch hours far faster than a 5-minute list video.',
    first: 'Pick one price people argue about and do the math on screen: what it really costs, line by line. The numbers are the visuals, so nothing needs filming.',
  },
  {
    n: 6,
    ic: 'map',
    h: 'Regional subsurface geography',
    chan: 'Redline Geography',
    stats: ['under 5,000 subs', '114K views in 3 days', '30-minute map docs'],
    why: 'A channel this small pulling numbers like that means the audience is there and the competition is not. Thirty-minute runtimes are exactly what the watch-hour count rewards.',
    first: 'One region, one thing under the ground, told as a map documentary. Maps and diagrams carry the whole video, which is why it can be made without a camera.',
  },
  {
    n: 5,
    ic: 'cpu',
    h: 'Visual tech explainers',
    chan: 'Bit by Bit Explained',
    stats: ['589K views', 'clean diagrams', 'pure-code visuals'],
    why: 'Viewers come for clarity, not a face. Clean diagrams are the whole product, and they are the kind of visual you no longer need an editor for.',
    first: 'Pick one piece of tech people use and do not understand, and explain it in diagrams. Claude can literally code those diagrams from scratch, so there is no timeline to edit.',
  },
  {
    n: 4,
    ic: 'bug',
    h: '3D creature cutaways',
    chan: 'Specimen',
    stats: ['18 videos total', '1 million views'],
    why: 'Eighteen uploads to a million views is what a niche with real demand and almost no supply looks like.',
    first: 'One creature, cut away in 3D to show what is inside and how it works. The 3D is the hook, so the first video is about one animal people are already curious about.',
  },
  {
    n: 3,
    ic: 'search',
    h: 'Internet mysteries',
    chan: 'Ren After Dark',
    stats: ['4 videos old', '62K views in 2 days'],
    why: 'A brand-new channel getting picked up within days means YouTube is actively looking for more of it. That window does not stay open.',
    first: 'One unsolved story from the internet, told start to finish. Screenshots, archived pages and narration carry it.',
  },
  {
    n: 2,
    ic: 'gavel',
    h: 'Official accountability bench trials',
    chan: 'Courtroom Ledger',
    stats: ['9 videos', '2.1M views', '$0 footage'],
    why: 'The footage already exists and costs nothing: public court livestreams. Nine videos to 2.1 million views shows how hungry this audience is.',
    first: 'Take one public court livestream and turn it into the story of the case: who, what happened, what the judge did. The footage is free; your job is the cut and the commentary.',
  },
  {
    n: 1,
    ic: 'shield-alert',
    h: 'Retail and financial fraud bodycam, with legal analysis',
    chan: 'Checkout Cuffs',
    also: 'Alpha Bodycam',
    stats: ['8-video channels', '2.7M views', '25-minute cases', '$10–15 RPM'],
    why: 'Channels eight videos old pulling 2.7 million views on 25-minute cases, hitting 4,000 watch hours in a single week. Long, gripping and well paid: the full set.',
    first: 'One fraud case: the bodycam footage, then the legal analysis of what the person was actually charged with and why. Twenty-five minutes, built from footage that already exists.',
  },
];

export default function SevenNiches() {
  return (
    <GuidePage source={SOURCE}>
      <header className="wb-hero">
        <div className="container container--narrow">
          <span className="pill-tag">The list from the video</span>
          <h1>
            7 faceless niches to lock in <em>before February 1st</em>
          </h1>
          <p className="wb-hero__sub">
            YouTube is doubling watch hours to 8,000 on February 1st. These are seven real, low-competition long-form
            niches pulling massive watch time right now, so you can hit the old 4,000-hour rule before the deadline.
            Each one has a real channel to go and look at, why it works, and how video #1 gets made without editing.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="container container--narrow">
          <div className="tk-list">
            {niches.map((x) => (
              <article className="tk-file gd-niche" key={x.n}>
                <span className="gd-niche__n">#{x.n}</span>
                <div className="tk-file__body">
                  <h3>
                    <span className="tk-file__ic"><Icon name={x.ic} /></span>
                    {x.h}
                  </h3>
                  <div className="gd-chips">
                    {x.stats.map((s) => <span className="gd-chip" key={s}>{s}</span>)}
                  </div>
                  <p><b>Why it works.</b> {x.why}</p>
                  <p className="gd-first"><b>Video #1 without editing.</b> {x.first}</p>
                  <div className="tk-file__act">
                    <a className="tk-dl" href={yt(x.chan)} target="_blank" rel="noreferrer">
                      <Icon name="play" /> See {x.chan}
                    </a>
                    {x.also && (
                      <a className="tk-dl" href={yt(x.also)} target="_blank" rel="noreferrer">
                        <Icon name="play" /> See {x.also}
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
          <p className="gd-small">
            Figures are from the channels as they stood when the video was made (12 December 2026). Go and look rather
            than take our word for it: numbers move every day.
          </p>
        </div>
      </section>

      <TrainingLoop source={SOURCE} lead="Picking the niche is one part of three.">
        <p>
          A niche is only where you point the channel. The free training covers the other two parts of the system:
          finding the one format that repeats, and a production system that keeps shipping it every week around a
          channel you own, while you still have a job.
        </p>
      </TrainingLoop>
    </GuidePage>
  );
}
