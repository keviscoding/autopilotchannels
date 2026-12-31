/** A lead-magnet guide is ONE JSON file in src/guides/specs/<slug>.json, shaped like GuideSpec.
 *  Someone comments the video's keyword, chat33 DMs them /guide/<slug>?source=ig-<keyword>, and this page
 *  delivers everything the video promised, with real screens and real proof, then ends on the VSL block.
 *
 *  Text fields take a small inline markup (see rich.tsx): **bold**, *green em*, `code`, [link](https://...).
 *  Image paths are site paths (/guide/<slug>/img/x.jpg, /guide/_shared/...): the files live in public/.
 *  `npm run guide:check` validates every spec, its redirect page and every image it names. */

export type Img = {
  src: string;
  alt: string;
  /** How the picture is framed: a phone (portrait screenshots), a browser window, or plain. */
  frame?: 'phone' | 'browser' | 'plain';
  caption?: string;
  /** Optional link the picture opens (e.g. the real channel). */
  href?: string;
};

export type Link = { label: string; href: string; icon?: string };

/** A recorded video with chapters. `t` is in seconds. */
export type CallClip = { src: string; poster: string; label: string; note: string; chapters: { t: number; title: string }[] };

export type Block =
  /** `after` replaces `text` from 1 February 2027, when the ad rules change. */
  | { type: 'p'; text: string; after?: string; size?: 'lead' | 'small' }
  | { type: 'steps'; items: { title: string; text?: string; copy?: { label?: string; text: string }; img?: Img }[] }
  | { type: 'copy'; label?: string; text: string }
  | { type: 'details'; summary: string; blocks: Block[] }
  | { type: 'figure'; img: Img }
  | { type: 'gallery'; items: Img[] }
  | { type: 'split'; img: Img; blocks: Block[]; flip?: boolean }
  | { type: 'cards'; items: { title: string; text: string; icon?: string; code?: string }[]; numbered?: boolean }
  | { type: 'table'; head?: [string, string]; rows: [string, string][]; mono?: boolean }
  | { type: 'board'; title: string; note?: string; items: { cmd: string; text: string; star?: boolean }[] }
  | { type: 'callout'; title: string; icon?: string; paras: string[]; tone?: 'green' | 'sand' }
  | { type: 'links'; items: Link[] }
  | {
      type: 'entries';
      items: {
        /** A number shows as #n (and anchors #n<n>); text, such as a tier letter, shows as written. */
        n?: string | number;
        icon?: string;
        title: string;
        chips?: string[];
        img?: Img;
        rows?: { label: string; text: string; accent?: boolean }[];
        links?: Link[];
        more?: { label: string; links: Link[] };
      }[];
    }
  | { type: 'proof'; ids: string[]; title?: string; lead?: string }
  /** The video's prompts in order, filled in live with the reader's own inputs: {key} in a prompt's text is replaced by
   *  the field with that key (or its placeholder in [brackets] while it is empty). Each prompt can link to the exact
   *  moment it was run in the source video. */
  | {
      type: 'kit';
      title: string;
      note?: string;
      fields: { key: string; label: string; placeholder: string }[];
      /** copyLabel: the label on the copy box when the text isn't a prompt (default "Copy the prompt"). */
      items: { title: string; where: string; text: string; copyLabel?: string; at?: string; href?: string; img?: Img }[];
    }
  /** A tickable plan. Ticks stay in this browser (localStorage, if it is allowed) under the block's id. */
  | { type: 'checklist'; id: string; title: string; note?: string; items: { title: string; text?: string }[] }
  /** A row per video the reader fills in and sorts by views. What they type stays in this browser (localStorage, if it
   *  is allowed) under the block's id. The copy box holds the same rows as text. */
  /** Two niches side by side: tap 0, 1 or 2 for each question, and it adds up the points. `bands` go from the top down:
   *  the first whose `min` the total reaches is the grade. Answers stay in this browser under the block's id. */
  | {
      type: 'grader';
      id: string;
      title: string;
      note?: string;
      items: { q: string; how?: string; options: [string, string, string] }[];
      bands: { min: number; label: string; text: string }[];
    }
  | { type: 'tracker'; id: string; title: string; note?: string; videos: number; perWeek: number; better: string[]; end: string }
  /** Views times $ per 1,000 views, with the video's own numbers as the start values. */
  | {
      type: 'calc';
      title: string;
      note?: string;
      views: number;
      rpm: number;
      presets?: { label: string; views: number }[];
    }
  /** A month's costs, with the reader's own numbers: tick the tools, set the number of videos, and compare the total with
   *  a price per video. Then the views that cover it, at an example rate the reader can change. */
  | {
      type: 'costs';
      title: string;
      note?: string;
      /** Start values. */
      videos: number;
      /** Optional second column: a price per video to compare with. Leave the three out for one column. */
      pay?: number;
      /** What the per-video price buys: the column's title and the input's label. */
      payTitle?: string;
      payField?: string;
      /** Example rate for the "covered by" views. Leave it out for a bill only: no rate, no views, and a slider for the videos. */
      rpm?: number;
      /** The total's title (default "Yourself, with AI"). */
      total?: string;
      items: { label: string; cost: number; per: 'month' | 'video'; on: boolean }[];
      /** Shown when the reader types more videos than one plan covers. */
      cap?: { videos: number; text: string };
    }
  /** What happened and on what day: counts out each date that follows from it (see planners.tsx). */
  | {
      type: 'deadline';
      title: string;
      note?: string;
      options: { label: string; ask: string; text: string; dates: { label: string; days: number }[] }[];
    }
  /** Tick what repeats from video to video, and it says what to change first. Put the most important item first. */
  /** Day by day from the reader's own start date. `d` counts from day 1. Ticks, date and pace stay in this browser under the id. */
  /** Three channels, judged on their last ten view counts. `line` = the views he starts looking at. */
  | { type: 'channels'; id: string; title: string; note?: string; line: number; example: { name: string; count: string; views: string } }
  | { type: 'ideas'; id: string; title: string; note?: string; slots: { kind: string; hint: string }[] }
  /** CLOCK page. `howoften` feeds `twoweeks` on the same page. */
  | { type: 'howoften'; title: string; note?: string }
  | { type: 'howlong'; title: string; note?: string; speed: number; example: string[] }
  | { type: 'twoweeks'; title: string; note?: string }
  /** MOVIE page. `label` names the story filled in under each box. */
  | { type: 'storymap'; label: string; boxes: { at: string; title: string; job: string; ours: string[] }[] }
  | { type: 'plants'; id: string; title: string; note?: string; facts: { chip: string; saves: string; seen: string }[] }
  | { type: 'mover'; title: string; note?: string }
  | { type: 'toolate'; title: string; note?: string; example: { chans: string; best: string; age: '' | 'new' | 'mid' | 'old' } }
  /** SEED page. */
  | { type: 'eightplan'; title: string; note?: string; example: { chan: string; best: string; who: string; why: string; vids: { t: string; b: string; a: string }[] } }
  | { type: 'isfull'; title: string; note?: string; example: { label: string; all: string; dead: string } }
  | { type: 'pickone'; title: string; note?: string; options: { label: string; head: string; paras: string[]; copy?: { label: string; text: string } }[] }
  /** TWICE page. `ruleswitch` and `hoursleft` turn over by themselves on 1 February 2027. */
  | { type: 'ruleswitch'; before: string; after: string; inBefore: string; inAfter: string; rows: [string, string, string][] }
  | { type: 'hoursleft'; title: string; note?: string; example: { have: string; len: string; watch: string; vids: string } }
  | { type: 'fiveparts'; title: string; note?: string; example: { big: string; ans: string; parts: { q: string; a: string; n: string }[] } }
  /** STRICT page: a flop against the reader's own normal. */
  | { type: 'flopdoctor'; title: string; note?: string; example: Record<'v' | 'n', { seen: string; click: string; watch: string; len: string }> }
  /** ESCAPE page. `titleswap` can add a title to `myfive` on the same page. `tap` = which words of the example are the subject. */
  | { type: 'stuckcheck'; title: string; note?: string }
  | { type: 'nextdoor'; title: string; note?: string }
  | { type: 'fivechecks'; title: string; note?: string; example: { views: string; norm: string; ups: string; age: 'new' | 'old'; door: 'yes' | 'no' } }
  | { type: 'titleswap'; title: string; note?: string; example: { title: string; tap: number[]; mine: string[] } }
  | { type: 'myfive'; title: string; note?: string }
  /** EXPORT page. Everything inside an `ifwho` shows only for the side they picked in `whoswitch`. */
  | { type: 'whoswitch'; title: string; yes: { label: string; text: string }; no: { label: string; text: string } }
  | { type: 'ifwho'; who: 'yes' | 'no'; blocks: Block[] }
  | { type: 'filerank'; title: string; note?: string; example: string }
  /** MASHUP page. "Use this pair" fills the mixer. */
  | { type: 'mashmix'; title: string; note?: string }
  | { type: 'mashdone'; title: string; note?: string; example: { a: string; b: string; n: string; best: string } }
  | { type: 'mashpairs'; pairs: { a: string; b: string; join: 'lens' | 'inside' | 'same' | 'versus'; title: string; seen: string }[] }
  /** Student-story pages: one checked sheet each (student.ts). */
  | { type: 'fillsheet'; sheet: 'rival' | 'first' | 'twist' | 'ending' | 'ask' | 'triple'; title: string; note?: string }
  /** Same-ending page: five videos on paper, repeated endings ringed (endings.ts). `tenends` = the ten endings, worked through. */
  | { type: 'endsheet'; title: string; note?: string }
  | { type: 'tenends' }
  /** Follow-ideas pages (follow.ts, followtools.tsx). `golist`: finished lines, each with a YouTube search for this month. */
  | { type: 'owntitles'; title: string; note?: string }
  | { type: 'swappick'; title: string; note?: string; swaps: { not: string; make: string; like: string; line: string; look: string }[] }
  | { type: 'guesspairs'; pairs: { title: string; a: { name: string; how: string; titles: string[] }; b: { name: string; how: string; titles: string[] }; answer: 'A' | 'B'; why: string; line: string }[] }
  | { type: 'lastthree'; title: string; note?: string }
  | { type: 'oldjob'; title: string; note?: string }
  | { type: 'twenty'; title: string; note?: string; example: string }
  | { type: 'sunday'; title: string; note?: string }
  | { type: 'fivex'; title: string; note?: string; example: { views: string; old: string; mine: string } }
  /** A short video we made, played on tap. `tall` = a Short. */
  | { type: 'clip'; src: string; poster: string; alt: string; caption: string; tall?: boolean }
  | { type: 'pervideo'; title: string; note?: string }
  | { type: 'threeshorts'; title: string; note?: string; like: [string, string, string] }
  | { type: 'tenpick'; title: string; note?: string; niches: { name: string; titles: string[]; hard: string; read: string }[] }
  | { type: 'fivelevels'; title: string; note?: string; example: { name: string; date: string; thing: string; num: string; where: string } }
  | { type: 'postcheck'; title: string; note?: string; example: { thing: string; script: string; only: string } }
  | { type: 'nightone'; title: string; note?: string; example: { n: string; s: string; b: string }[] }
  | { type: 'month'; title: string; note?: string; days: { d: number; title: string; mins: string; video?: number; todo: string[]; type?: string; have: string }[] }
  | { type: 'fifty'; title: string; note?: string }
  | { type: 'napkin'; title: string; note?: string; dm: { label: string; href: string; handle: string } }
  | { type: 'sixvideos'; title: string; note?: string }
  | { type: 'fiverows'; title: string; note?: string; example: string[] }
  | { type: 'kettle'; title: string; note?: string; example: string[] }
  /** `rel` = YouTube's own order instead of most views first. */
  | { type: 'golist'; rel?: boolean; button: string; items: { title: string; q: string; text?: string; flag?: string }[] }
  /** LESSON page (first-call). */
  | { type: 'feedperson'; title: string; note?: string; people: { label: string; who: string }[] }
  | { type: 'deadcount'; title: string; note?: string; example: { name: string; marks: string; done: boolean } }
  | { type: 'dropcheck'; title: string; note?: string; examples: { label: string; q: { v1: string; m1: string; v2: string; m2: string } }[] }
  | { type: 'showncheck'; title: string; note?: string; example: { imp: string; ctr: string; age: 'new' | 'old' } }
  | { type: 'nicheboard'; title: string; note?: string; example: { name: string; vids: string; over: string; like: string; who: string; mins: string; last: string; rpm: string }[] }
  | { type: 'viewsneed'; title: string; note?: string; target: number; rpm: number; low: number }
  | { type: 'week'; id: string; title: string; note?: string; long: string }
  | {
      type: 'dayplan';
      id: string;
      title: string;
      note?: string;
      paces: { label: string; text: string; groups: { name: string; days: { d: number; title: string; text: string }[] }[] }[];
    }
  /** YouTube Studio numbers in, one thing to change out. Line: `seen` impressions, `click` %, `stay` % left at 30 seconds. */
  | { type: 'diagnose'; title: string; note?: string; seen: number; click: number; stay: number; early: string; unseen: string; unclicked: string; left: string; fine: string }
  | { type: 'repeats'; title: string; note?: string; none: string; items: { label: string; fix: string }[] }
  /** A big set of prompts in groups: a tab per group, a search over all of them, and the reader's own words filled into
   *  every {key}. Numbers restart in each group, as on the reel. */
  | {
      type: 'prompts';
      title: string;
      note?: string;
      fields: { key: string; label: string; placeholder: string }[];
      groups: { name: string; note?: string; items: { title: string; text: string; star?: boolean }[] }[];
    }
  /** The reel's tier board: a row per tier, tap a card to read about it. */
  | {
      type: 'tiers';
      title: string;
      note?: string;
      tiers: string[];
      items: { tier: string; name: string; price: string; rows: { label: string; text: string }[]; link?: Link }[];
    }
  /** Watch hours into views: minutes watched per view in, views needed for each hours bar out. */
  | {
      type: 'hours';
      title: string;
      note?: string;
      /** Start value: average minutes watched per view. */
      minutes: number;
      /** The bars to show, e.g. [{ label: 'Today', hours: 4000 }, { label: 'From February 1st', hours: 8000 }]. */
      bars: { label: string; hours: number }[];
      presets?: number[];
      /** Optional comparison line under the result, e.g. "or 10,000,000 Shorts views". */
      versus?: string;
    }
  /** "Does this hit me?": the reader says whether they are in the Partner Program yet and types their numbers; the
   *  block shows, for each bar, what is left (or that it is met) and how much waiting for the next bar adds. */
  | {
      type: 'barcheck';
      title: string;
      note?: string;
      /** Shown when the reader taps "Yes, I'm in". */
      inAlready: string;
      /** Shown under the results when the first bar is already met. */
      met: string;
      /** Starts the line on what waiting adds, e.g. "Apply after February 1st instead, and your gap grows by". */
      wait: string;
      /** In order: the bar you get by qualifying and applying first, then the later one. */
      bars: { label: string; subs: number; hours: number; shorts: number }[];
      /** Optional: minutes watched per view, to turn the hours left into views (an example, labelled as one). */
      minutes?: number;
    };

export type Section = {
  /** Anchor id (#id) and the label in "On this page". */
  id: string;
  title: string;
  /** Short label for the contents list, if the title is long. */
  nav?: string;
  kicker?: string;
  lead?: string;
  tone?: 'paper' | 'sand';
  blocks: Block[];
};

export type GuideSpec = {
  slug: string;
  /** The comment keyword he SAYS on the reel (chat33 flow). Tracking tag defaults to ig-<keyword lowercase, no space>. */
  keyword: string;
  /** Other comment words whose DM opens this page with ?source=ig-<word> (a simpler word for a re-worded script).
   *  The page says "You commented <word>" only for `keyword` or one of these, never text from the URL. */
  alsoWords?: string[];
  /** A posted reel that SAYS an older guide's word gets its own page: that word's DM points here now (owner 12-21,
   *  MONETIZE on dn9). Names the slug (or slugs) whose keyword this page takes over, so guide:check allows the shared word. */
  takesKeywordFrom?: string | string[];
  /** A paid follower ad's page (Meta ads): guide:check refuses money words, dollar signs and any proof but AD_PROOF. */
  ad?: boolean;
  source?: string;
  /** Advice about paying anybody (LEGIT): no client results and no training at the end. proof.ids and vsl.body stay empty. */
  noPitch?: boolean;
  /** The video this page belongs to: our job id and its title/hook, so a reader knows they are in the right place. */
  video: { job: string; title: string;
    /** Shown instead of the quoted title, e.g. "my view jail reel": fits however he films the opening line. */
    ref?: string; url?: string;
    /** Replaces "Here is all of it." after the comment word. */
    here?: string };
  /** What the video promised, in one line. The page must deliver all of it. */
  promise: string;
  /** Date the figures and screenshots were taken, shown under the page. */
  asOf: string;
  meta: { title: string; description: string; ogImage?: string };
  hero: {
    kicker: string;
    /** Use *word* for the green emphasis. */
    title: string;
    sub: string;
    /** The reel promised "the free training": a button to it at the top, with this line under it. */
    training?: string;
    img?: Img;
    /** Several phone screenshots fanned out instead of one picture. */
    fan?: Img[];
    /** The page IS this video: it plays at the top, in place of the pictures. */
    call?: CallClip;
    /** Small facts under the hero, e.g. "Free · MIT". */
    facts?: string[];
  };
  sections: Section[];
  /** Real client results ("skin in the game"), from src/guides/proof.ts. Rendered just before the VSL. */
  proof: { title: string; lead?: string; ids: string[] };
  /** The end of every guide: one video card with a play button that opens the free training. */
  vsl: { title: string; body: string[]; button?: string };
  /** Where every fact came from (kept for us; rendered as a small note at the bottom). */
  sources: string[];
};
