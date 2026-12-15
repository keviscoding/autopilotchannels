/** Real client results a guide may show ("skin in the game"). Every entry is a result the site already shows or
 *  one the owner cleared, with its real pixels: client channel names, avatars and thumbnails stay blurred.
 *  Source of truth on the Mac: big-frontier/personal-brand/proof/pool.json + case-studies.json.
 *  Held results (Theo, Fahad, Anton, Pluto, Sasha, Pinoxy's AI-edited image) are NOT here on purpose. */

export type Proof = {
  id: string;
  who: string;
  line: string;
  /** A still (real screenshot) or a short real clip with a poster. */
  img?: string;
  video?: { src: string; poster: string };
  alt: string;
  /** Optional: the client telling it in their own words. */
  interview?: string;
};

export const PROOF: Record<string, Proof> = {
  noah: {
    id: 'noah',
    who: 'Noah, United States',
    line: 'Works in IT and kept his job the whole time. $6,727.73 and 698.6K views in his last 28 days, on about 15 to 20 minutes a day.',
    img: '/guide/_shared/proof/noah-analytics.jpg',
    alt: "Noah's YouTube Studio: 698.6K views and US$6,727.73 estimated revenue in 28 days",
    interview: 'https://www.youtube.com/watch?v=0lMNtHqY3fU',
  },
  pamela: {
    id: 'pamela',
    who: 'Pamela, Australia',
    line: 'Past $10k a month, working on the channel once her kids are in bed.',
    video: { src: '/pamela-stats.mp4', poster: '/pamela-poster.jpg' },
    alt: "Pamela's YouTube Studio on a call: 40.3M views and $10,212.36 in 28 days",
  },
  // Added 2026-12-15 (posts chat, Kevis's new win). Blurred: channel name, avatar, thumbnails. Never claim an RPM or
  // "monetized" for him on a page until Kevis says it on the record.
  leandro: {
    id: 'leandro',
    who: 'Leandro, Brazil',
    line: 'About a month in. His channel for older viewers: 236.9K views and 7.2K watch hours in 28 days, 101,553 of those views in 48 hours.',
    img: '/guide/_shared/proof/leandro-insights.jpg',
    alt: "Leandro's channel insights: 236.9K views, 7.2K watch hours, 101,553 views in 48 hours",
  },
};

export const PROOF_NOTE =
  'Real client results, with their channel details blurred. Examples, not typical results: most channels take longer, and plenty of people who try this never earn from it. No earnings are guaranteed.';
