import { GuidePage, Icon, TrainingLoop } from './GuideShell';

/** /guide/7-niches: what Kevis's "7 fastest faceless niches before Feb 1" video (job 771d) promised in its
 *  comment-HEADSTART DM: "the exact breakdown of all 7 niches, including how to source or code video #1
 *  without editing". Niches, channels and numbers are his own script (format request 7abf, 12 Dec 2026).
 *  The "video #1" lines restate the format his script names for each niche; nothing else is added. */

const SOURCE = 'guide-7-niches';

const ch = (handle: string) => `https://www.youtube.com/@${handle}/videos`;

type Chan = { name: string; handle: string };
type Niche = {
  n: number; ic: string; h: string; main: Chan[]; backups?: Chan[]; backupLabel?: string;
  stats: string[]; top: string; why: string; first: string;
};

/** Channels, handles and numbers: Kevis's own list (handoffs/ugc-hub-files/7-niches-channels-1212.md, 12 Dec 2026);
 *  every handle checked to open the right channel. Where his list and the reel script differ, his list wins. */
const niches: Niche[] = [
  {
    n: 7,
    ic: 'car',
    h: 'Consumer price and car economics',
    main: [{ name: 'The Real Math', handle: 'TheRealMath-y9c' }],
    backups: [{ name: 'The Sleeper List', handle: 'thesleeperlist' }],
    backupLabel: 'Backup, zero flops',
    stats: ['281K on one video', '20-minute breakdowns', '$12–18 RPM'],
    top: '“Why Car Prices Won’t Drop Even Though Nobody Can Buy” (281K)',
    why: 'Money-adjacent topics pay some of the best RPMs on YouTube, and a 20-minute breakdown stacks watch hours far faster than a 5-minute list video.',
    first: 'Pick one price people argue about and do the math on screen: what it really costs, line by line. The numbers are the visuals, so nothing needs filming.',
  },
  {
    n: 6,
    ic: 'map',
    h: 'Regional subsurface geography',
    main: [{ name: 'Redline Geography', handle: 'RedlineTerritory' }],
    backups: [
      { name: 'The Hidden Provinces', handle: 'hiddenprovinces' },
      { name: 'Odd Atlas Files', handle: 'OddAtlasFiles' },
    ],
    backupLabel: 'Same niche, more proof',
    stats: ['under 5,000 subs', '114K on one video', '30-minute map docs'],
    top: '“We Drained the Mississippi River” (114K), “We Drained Lake Pontchartrain” (24K)',
    why: 'A channel this small pulling numbers like that means the audience is there and the competition is not. Thirty-minute runtimes are exactly what the watch-hour count rewards.',
    first: 'One region, one thing under the ground, told as a map documentary. Maps and diagrams carry the whole video, which is why it can be made without a camera.',
  },
  {
    n: 5,
    ic: 'cpu',
    h: 'Visual tech explainers',
    main: [{ name: 'Bit by Bit Explained', handle: 'BitByBitExplained404' }],
    backups: [{ name: 'Just Explained', handle: 'justexplainedyt' }],
    backupLabel: 'Backup',
    stats: ['781K on one video', 'clean diagrams', 'pure-code visuals'],
    top: '“Data Sizes Explained in 14 Minutes” (781K), “Every CPU Nanometer Size Explained in 23 Minutes” (776K), “Every BIT Size Explained in 25 Minutes” (549K)',
    why: 'Viewers come for clarity, not a face. Clean diagrams are the whole product, and they are the kind of visual you no longer need an editor for.',
    first: 'Pick one piece of tech people use and do not understand, and explain it in diagrams. Claude can literally code those diagrams from scratch, so there is no timeline to edit.',
  },
  {
    n: 4,
    ic: 'bug',
    h: '3D creature cutaways',
    main: [{ name: 'Specimen', handle: 'SpecimenHD' }],
    stats: ['18 videos', '5.66K subs', '1M on one video'],
    top: '“Daddy Long Legs” (1M), “What’s Inside a Spider?” (270K), “What’s Inside a Sperm Whale?” (268K)',
    why: 'Eighteen uploads and under 6,000 subscribers, with a video past a million views: that is what a niche with real demand and almost no supply looks like.',
    first: 'One creature, cut away in 3D to show what is inside and how it works. The 3D is the hook, so the first video is about one animal people are already curious about.',
  },
  {
    n: 3,
    ic: 'search',
    h: 'Dark internet mysteries',
    main: [{ name: 'Ren After Dark', handle: 'itsrenafterdark' }],
    stats: ['4 videos', '692 subs', '62K on one video'],
    top: '“Nobody Could Read This Website. Then It Showed Up in Congress” (62K), “72,000 Videos” (19K)',
    why: 'Four videos and under 700 subscribers, and YouTube is already pushing one to 62,000 views. A channel that new getting picked up means the algorithm wants more of it.',
    first: 'One unsolved story from the internet, told start to finish. Screenshots, archived pages and narration carry it.',
  },
  {
    n: 2,
    ic: 'gavel',
    h: 'Official accountability bench trials',
    main: [{ name: 'Courtroom Ledger', handle: 'CourtroomLedgerTV' }],
    stats: ['9 videos', '5.53K subs', '2.1M on one video', '$0 footage'],
    top: '“Cop Mocks Cyclist as ‘Jailhouse Lawyer’” (2.1M), “Driver Brings Secret Dashcam Footage to Traffic Court” (999K)',
    why: 'The footage already exists and costs nothing: public court livestreams. Nine videos in, one is at 2.1 million views, which shows how hungry this audience is.',
    first: 'Take one public court livestream and turn it into the story of the case: who, what happened, what the judge did. The footage is free; your job is the cut and the commentary.',
  },
  {
    n: 1,
    ic: 'shield-alert',
    h: 'Retail and financial fraud bodycam, with legal analysis',
    main: [
      { name: 'Checkout Cuffs', handle: 'checkoutcuffs' },
      { name: 'Alpha Bodycam', handle: 'AlphaBodycam86' },
    ],
    stats: ['8 videos', '2.7M+ views', '25-minute cases', '$10–15 RPM'],
    top: 'Checkout Cuffs: “Mom Caught Shoplifting at Target” (1.9M), “Swapped Barcodes” (517K). Alpha Bodycam: the $24K pawn shop case (884K), the $84,000 Audi scam (210K)',
    why: 'Checkout Cuffs is eight videos old with 2.7 million views on 25-minute cases. Long, gripping and well paid: the full set.',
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
            On February 1st YouTube doubles the watch hours new channels need to get monetized, from 4,000 to 8,000. These are seven real, low-competition long-form
            niches pulling massive watch time right now, so you can hit the old 4,000-hour rule before the deadline.
            Each one has the real channel to go and look at (open its Popular tab to see the outliers), why it works, and how video #1 gets made without editing.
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
                  <p className="gd-top"><b>Top videos.</b> {x.top}</p>
                  <p className="gd-first"><b>Video #1 without editing.</b> {x.first}</p>
                  <div className="tk-file__act">
                    {x.main.map((c) => (
                      <a className="tk-dl" href={ch(c.handle)} target="_blank" rel="noreferrer" key={c.handle}>
                        <Icon name="play" /> See {c.name}
                      </a>
                    ))}
                  </div>
                  {x.backups && (
                    <p className="gd-backup">
                      {x.backupLabel}:{' '}
                      {x.backups.map((c, i) => (
                        <span key={c.handle}>
                          {i > 0 && ', '}
                          <a href={ch(c.handle)} target="_blank" rel="noreferrer">{c.name}</a>
                        </span>
                      ))}
                    </p>
                  )}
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
