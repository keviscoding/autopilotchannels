import { CopyBox, GuidePage, Icon, TrainingLoop } from './GuideShell';

/** /guide/youtube-agent-skill: what Kevis's "Everyone is telling you to use Claude..." video (job 4e1e)
 *  promised in its comment-HEADSTART DM. Every fact is from that script or the repo's own README
 *  (github.com/Jakeschincariol/youtube-agent-skill, read 12 Dec 2026). */

const SOURCE = 'guide-youtube-agent-skill';
const REPO = 'https://github.com/Jakeschincariol/youtube-agent-skill';

const firstFour = [
  {
    cmd: '/yt-script',
    ic: 'pen-line',
    h: 'Your hook',
    p: 'One idea becomes a script. It writes five hooks off 21 proven formulas, scores them, then gives you the spoken script with the retention beats marked. Run it before you waste a take on a weak opening.',
  },
  {
    cmd: '/yt-package',
    ic: 'image',
    h: 'Your packaging',
    p: 'Checks your title and thumbnail together, as one pairing, for truncation, duplication and vagueness. Most people write them separately, which is why half the click surface says the same thing twice.',
  },
  {
    cmd: '/yt-retention',
    ic: 'activity',
    h: 'Your drop-off',
    p: 'Reads your YouTube Studio retention export and pinpoints the exact second viewers leave, and what you were saying when they did. You stop guessing why a video died.',
  },
  {
    cmd: '/yt-viral',
    ic: 'flame',
    h: 'The viral command',
    p: "Scans your niche for outlier videos, ranked by how far each one beat its own channel's median rather than by how big the channel is, then breaks down why they popped. This is the one I would open first.",
  },
];

const all = [
  ['/yt-script', 'One idea into a script: five hooks off 21 formulas, scored, then the spoken script with the retention beats marked.'],
  ['/yt-package', 'Title and thumbnail as one pairing, linted for truncation, duplication and vagueness.'],
  ['/yt-edit', 'A transcript into an edit decision list: dead air, filler, retakes, with timecodes.'],
  ['/yt-comment', 'Your comment section sorted into four piles, replies in your voice, and which one to pin.'],
  ['/yt-plan', 'A week that fits the hours you actually have: one anchor video, one cheap one, three Shorts.'],
  ['/yt-viral', "What is working in your niche, ranked by how far each video beat its own channel's median."],
  ['/yt-retention', 'Your retention export read properly: the hook leak, the cliffs, the slide, and what to change.'],
  ['/yt-shorts', 'The Shorts already hiding inside a long video, with a new first line written for each.'],
  ['/yt-seo', 'The description, the tags worth having, and the three searches the video should win.'],
  ['/yt-chapters', "Chapters from a transcript, checked against YouTube's own rules so they actually show."],
  ['/yt-audit', 'The whole channel, ending in one fix rather than twenty.'],
];

export default function YouTubeAgentSkill() {
  return (
    <GuidePage source={SOURCE}>
      <header className="wb-hero">
        <div className="container container--narrow">
          <span className="pill-tag">The setup from the video</span>
          <h1>
            The <em>YouTube Agent Skill</em>, set up in ten seconds
          </h1>
          <p className="wb-hero__sub">
            The free, open-source Claude plugin from the video: eleven slash commands that live inside Claude Code,
            each with its own job. Here is the link, the exact install, the four I would run first, and the honest
            part about what it does not do.
          </p>
          <a className="gd-repo" href={REPO} target="_blank" rel="noreferrer">
            <span className="gd-repo__ic"><Icon name="git-branch" /></span>
            <span className="gd-repo__txt">
              <b>Jakeschincariol / youtube-agent-skill</b>
              <span>Free · MIT licence · no signup, no API key · 9,600+ stars on 12 Dec 2026</span>
            </span>
            <Icon name="external-link" />
          </a>
        </div>
      </header>

      <section className="section">
        <div className="container container--narrow">
          <h2 className="section-title">Install it</h2>
          <ol className="gd-steps">
            <li>
              <b>Open Claude.</b> Claude Code is the full version: the commands come with six small Python tools,
              which is most of the point of <code>/yt-script</code>, <code>/yt-retention</code> and{' '}
              <code>/yt-edit</code>.
            </li>
            <li>
              <b>Paste this and send it.</b> Claude installs the skill and checks it works.
              <CopyBox label="Paste into Claude" text={`${REPO}\n\nInstall this skill, then confirm /yt-script works.`} />
            </li>
            <li>
              <b>Spend ten minutes on your voice file.</b> Every command reads it, and it matters because you have
              to say these words out loud. Easiest way: send Claude three of your own videos and ask it to write
              your <code>voice.md</code> from them.
            </li>
          </ol>
          <details className="gd-more">
            <summary>Prefer to install it yourself?</summary>
            <p>In Claude Code, either clone it into your skills folder:</p>
            <CopyBox
              label="Terminal"
              text={`git clone ${REPO}.git\ncp -r youtube-agent-skill/skills/yt-* ~/.claude/skills/`}
            />
            <p>or add it as a plugin:</p>
            <CopyBox
              label="Inside Claude Code"
              text={'/plugin marketplace add Jakeschincariol/youtube-agent-skill\n/plugin install youtube-agent'}
            />
            <p>
              No Claude Code at all? Paste any single <code>SKILL.md</code> from the repo at the top of a normal
              Claude chat and it runs as a mode. You lose the Python tools, the rest still works.
            </p>
          </details>
        </div>
      </section>

      <section className="section section--sand">
        <div className="container container--narrow">
          <h2 className="section-title">The four I would run first</h2>
          <p className="tk-lead">Your hook, your packaging and your drop-off, so you never have to guess them again. Then the craziest one.</p>
          <div className="tk-list">
            {firstFour.map((c, i) => (
              <div className="tk-file" key={c.cmd}>
                <span className="tk-file__n">0{i + 1}</span>
                <div className="tk-file__body">
                  <h3>
                    <span className="tk-file__ic"><Icon name={c.ic} /></span>
                    {c.h} <code className="gd-cmd">{c.cmd}</code>
                  </h3>
                  <p>{c.p}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container container--narrow">
          <h2 className="section-title">All eleven commands</h2>
          <div className="gd-table">
            {all.map(([cmd, what]) => (
              <div className="gd-row" key={cmd}>
                <code className="gd-cmd">{cmd}</code>
                <span>{what}</span>
              </div>
            ))}
          </div>
          <div className="gd-honest">
            <h3><Icon name="shield-check" /> The honest part</h3>
            <p>
              It is the brain, not the whole channel. It writes, checks and plans, and it never publishes anything
              without you: every command ends in something you copy and a question, ship it or change it.
            </p>
            <p>
              The hook score is a heuristic, not a predictor. A low score is a reason to look again, a high score is
              not a promise. And it never invents a number: if a command needs a figure it does not have, it asks you.
            </p>
          </div>
        </div>
      </section>

      <TrainingLoop source={SOURCE} lead="The plugin is the brain. It is not the channel.">
        <p>
          It will tell you what to make and why the last one died. It will not tell you which niche to point it at,
          which format to repeat, or who makes the videos every week while you have a job. That is the other two
          thirds, and it is what the free training covers: choosing the right opportunity, finding a repeatable
          winning format, and installing a production system around a channel you own.
        </p>
      </TrainingLoop>
    </GuidePage>
  );
}
