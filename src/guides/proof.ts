/** Real client results a guide may show ("skin in the game"). Every entry is a result the site already shows or
 *  one the owner cleared, with its real pixels: client channel names, avatars and thumbnails stay blurred.
 *  Source of truth on the Mac: big-frontier/personal-brand/proof/pool.json + case-studies.json.
 *  Held results (Theo, Fahad, Anton, Pluto, Sasha's revenue picture, Pinoxy's AI-edited image) are NOT here on purpose.
 *  sasha_ad is his interview only, his own words, no figures. */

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
    line: 'Works in IT and kept his job the whole time. $6,727.73 in his last 28 days, on about 15 to 20 minutes a day.',
    img: '/guide/_shared/proof/noah-analytics.jpg',
    alt: "Noah's YouTube Studio: 698.6K views and US$6,727.73 estimated revenue in 28 days",
    interview: 'https://www.youtube.com/watch?v=0lMNtHqY3fU',
  },
  // Added 2026-12-21 for the follower-ad pages (spec "ad": true). Meta's ad rules: no money anywhere, so his revenue box
  // is blurred and the line says no figure (his views stay out of text too, carousels.md). No interview link: it talks money.
  noah_ad: {
    id: 'noah_ad',
    who: 'Noah, United States',
    line: 'Works in IT and kept his 9-5 the whole time, on about 15 to 20 minutes a day.',
    img: '/guide/_shared/proof/noah-analytics-ad.jpg',
    alt: "Noah's YouTube Studio overview for his last 28 days, the revenue box blurred",
  },
  pamela: {
    id: 'pamela',
    who: 'Pamela, Australia',
    line: 'Past $10k a month, working on the channel once her kids are in bed.',
    video: { src: '/pamela-stats.mp4', poster: '/pamela-poster.jpg' },
    alt: "Pamela's YouTube Studio on a call: 40.3M views and $10,212.36 in 28 days",
  },
  // Added 2026-12-24 (FACTORY, BEDTIME pages): the same screen with its dates. She edits her own videos; never say she
  // used the Claude Code system.
  pamela_june: {
    id: 'pamela_june',
    who: 'Pamela, Australia',
    line: '$10,212.36 in 28 days, 23 May to 19 June 2026, working on it once her kids were in bed.',
    video: { src: '/pamela-stats.mp4', poster: '/pamela-poster.jpg' },
    alt: "Pamela's YouTube Studio on a call: 40.3M views and $10,212.36 in 28 days",
  },
  // Added 2026-12-24 (BEDTIME, PLANT pages). First name only. NOT monetized: never hint that he earns.
  vikash: {
    id: 'vikash',
    who: 'Vikash, HeadStart mentoring',
    line: '12 impressions a day after posting, on 15 November. 120,104 views by 23 December. Not monetized yet: he still needs the subscribers.',
    img: '/guide/_shared/proof/vikash-views.jpg',
    alt: "Vikash's YouTube Studio: a flat line, then 120,104 views in 365 days",
  },
  // Added 2026-12-15 (posts chat, Kevis's new win). Blurred: channel name, avatar, thumbnails. Never claim an RPM for
  // him. Monetized is on screen for his SECOND channel only (leandro_ypp below); never say this channel is monetized.
  leandro: {
    id: 'leandro',
    who: 'Leandro, Brazil',
    line: 'About three weeks after joining. His channel for older viewers: 236.9K views and 7.2K watch hours in 28 days, 101,553 of those views in 48 hours.',
    img: '/guide/_shared/proof/leandro-insights.jpg',
    alt: "Leandro's channel insights: 236.9K views, 7.2K watch hours, 101,553 views in 48 hours",
  },
  // Added 2026-12-29 (student-story pages). Cropped from recorded calls: no names, faces, titles or channels.
  pamela_short: {
    id: 'pamela_short',
    who: 'Pamela, Australia',
    line: 'One 30-second Short: 8.4 million views and $2,404.11, in its first 12 days or so. She says it took about an hour to edit.',
    img: '/guide/_shared/proof/pamela-short.jpg',
    alt: "One of Pamela's Shorts in YouTube Studio: 8.4m views, +2.1k subscribers, $2,404.11 estimated revenue",
  },
  // NEVER say or hint that Fahad was monetized: the revenue box is blank on his screen.
  fahad: {
    id: 'fahad',
    who: 'Fahad, edits on his phone',
    line: 'One Short: 14,657,967 views. Before that, 1,000 views was a big thing for him.',
    img: '/guide/_shared/proof/fahad-short.jpg',
    alt: "One of Fahad's Shorts in YouTube Studio: 14,657,967 views, +20.8K subscribers",
  },
  anton: {
    id: 'anton',
    who: 'Anton, teaches dance',
    line: "35.2 million views in 28 days, and his screen said $847.78. Shorts don't pay much, and he wasn't monetized for all of it.",
    img: '/guide/_shared/proof/anton-28.jpg',
    alt: "Anton's YouTube Studio, 10 September to 7 October 2025: 35,151,913 views, +119.0K subscribers, $847.78 estimated revenue",
  },
  // Added 2026-12-23 (HUMAN page): the same screen, saying only what it shows.
  leandro_views: {
    id: 'leandro_views',
    who: 'Leandro, Brazil',
    line: '236.9K views in 28 days, on his own channel insights.',
    img: '/guide/_shared/proof/leandro-insights.jpg',
    alt: "Leandro's channel insights: 236.9K views in 28 days",
  },
  // Added 2026-12-16 (RESEARCH page). His own WhatsApp to Kevis: YouTube Studio's Partner Program welcome, 15 Dec 2026,
  // "that second channel rn". The screen names no channel: it is his SECOND channel, not the one in 'leandro' above.
  // Profile photo left in, Kevis's call for WhatsApp win proof (proof pool, 2026-12-15).
  leandro_ypp: {
    id: 'leandro_ypp',
    who: 'Leandro, Brazil',
    line: 'Three weeks after joining, YouTube accepted his second channel into the Partner Program. He sent us the welcome the same day.',
    img: '/guide/_shared/proof/leandro-ypp.jpg',
    alt: "Leandro's WhatsApp: 'that second channel rn' and YouTube Studio's notice, Welcome to YouTube Partner Program, Dec 15, 2026",
  },
  // Added 2026-12-21 for the CLAUDESPEED ad page. His revenue picture stays HELD (labelled "Created by Google Generative
  // AI", pool.json): never use it or any figure from it. This is a still from his own public interview (yt YOALp81wuhU,
  // ~2:00, face cams only, no screen share; his call background is a virtual one). The line quotes only what he says:
  // "I am 53" (2:46), "quite acquainted with the AI" (5:16), "my channel got monetized in 17 days" (8:06). He never
  // names Claude or any tool. No money in the line.
  sasha_ad: {
    id: 'sasha_ad',
    who: 'Sasha, 53',
    line: 'In his own words: "Just for the record, I am 53." Starting out, "I didn\'t know nothing about YouTube." He was "quite acquainted with the AI", and "my channel got monetized in 17 days."',
    img: '/guide/_shared/proof/sasha-interview-ad.jpg',
    alt: 'Sasha and Kevis on a video call, recorded for his interview',
  },
  // Added 2026-12-16 (RESEARCH page). A frame of his own screen recording (proof pool: headstart/mike-stats.mp4, the pool's
  // crop, so his burned-in captions are out); his avatar is already blurred in the recording. 28 days = 10 Mar to 6 Apr 2026.
  mike: {
    id: 'mike',
    who: 'Mike, United Kingdom',
    line: '85.5M views, 320.8K watch hours and 27.6K new subscribers in his last 28 days.',
    img: '/guide/_shared/proof/mike-analytics.jpg',
    alt: "Mike's YouTube Studio: 85.5M views, 320.8K watch hours and +27.6K subscribers in 28 days",
  },
  mike_revenue: {
    id: 'mike_revenue',
    who: 'Mike, United Kingdom',
    line: '$16,427.30 in estimated revenue in the same 28 days, 10 March to 6 April 2026.',
    img: '/guide/_shared/proof/mike-revenue.jpg',
    alt: "Mike's YouTube Studio on his laptop: estimated revenue $16,427.30 and +27.6K subscribers, Mar 10 to Apr 6, 2026, last 28 days",
  },
  // Added 2026-12-21 (guide backlog). His own interview on Kevis Unfiltered (yt mcns8yAYJU8) at 854 s, the Studio
  // Revenue tab; the crop cuts the sidebar, so no channel name or avatar shows. Header Aug 11 - Sep 7, 2026 as recorded.
  // ON HOLD 2026-12-23 (hub): the date box says Aug 11 - Sep 7, 2026 but the chart under it runs Mar 3 - Mar 30, 2026. Don't
  // use this card until Kevis confirms which 28 days it covers. It was on: comeback-plan, consistency-lie,
  // five-niches-working, fix-ai-edit, view-jail (their old wording is in git, before this change).
  guilherme: {
    id: 'guilherme',
    who: 'Guilherme',
    line: 'From flatlined uploads to US$7,317.16 in estimated revenue in 28 days, on his own Studio in his interview.',
    img: '/guide/_shared/proof/guilherme-revenue.jpg',
    alt: "Guilherme's YouTube Studio Revenue tab: estimated revenue US$7,317.16, last 28 days, Aug 11 to Sep 7, 2026",
    interview: 'https://www.youtube.com/watch?v=mcns8yAYJU8',
  },
  // Added 2026-12-23 (STUCK page). His phone screenshots in his DM to Kevis, 21 Dec 2026 (cleared, owner 12-21); top
  // content titles blurred. Never show or quote the line under them, and never the figure on his video's thumbnail.
  // Changed 2026-12-26 (hub): picture cut above his video titles, and no interview link (its title says "Monetized in 13 Days").
  ryan: {
    id: 'ryan',
    who: 'Ryan, HeadStart mentoring',
    line: '92 impressions across three videos on 18 November. 2.0M views and US$2,210.78 in estimated revenue by 20 December.',
    img: '/guide/_shared/proof/ryan-dash.jpg',
    alt: "Ryan's YouTube Studio app: US$2.2k estimated revenue and 2.0M views from 23 November to 20 December 2026, December so far US$2,210.78",
  },
  // Added 2026-12-26 (COACH page). The same 21 Dec chat as `ryan`, cut above his video titles, and with no interview link:
  // that video's title says "Monetized in 13 Days", which we don't say on this page.
  ryan_dash: {
    id: 'ryan_dash',
    who: 'Ryan, HeadStart mentoring',
    line: "His YouTube Studio up to 20 December: US$2,210.78 for the month so far, by YouTube's estimate, and 2.0M views in 28 days.",
    img: '/guide/_shared/proof/ryan-dash.jpg',
    alt: "Ryan's YouTube Studio app, 23 November to 20 December 2026: US$2.2k estimated revenue, December so far US$2,210.78, and 2.0M views",
  },
  ryan_chat: {
    id: 'ryan_chat',
    who: 'Ryan, when he sent it',
    line: 'I asked how the channel was doing. He was at work, so he sent it from his phone.',
    img: '/guide/_shared/proof/ryan-chat.jpg',
    alt: "Kevis asks Ryan for his analytics on 21 December 2026; Ryan says he's at work and can only send screenshots from his phone",
  },
  // Added 2026-12-21. His Studio as shown in his interview (yt nMcltSa9_vw, ~7:30): best day Wed 3 Jun 2026 US$449.58,
  // 60.9M views in 2026. Never the interview title or thumbnail figures (packaging only, never said or shown).
  rich: {
    id: 'rich',
    who: 'Rich',
    line: '60.9M views on his channel in 2026, and US$449.58 on his best day, 3 June, from Shorts.',
    img: '/guide/_shared/proof/rich-studio.jpg',
    alt: "Rich's YouTube Studio in Spanish: 60.9M views in 2026, best day Wed 3 Jun 2026 449.58 US$",
    interview: 'https://www.youtube.com/watch?v=nMcltSa9_vw',
  },
  // Added 2026-12-21. His message to Kevis in the mentoring chat, 19 Dec 2026, and the unopened YouTube box; the FedEx
  // label is softened, his heart reaction kept (owner 12-19: don't blur him). Say only that the plate arrived.
  rich_plate: {
    id: 'rich_plate',
    who: 'Rich, HeadStart mentoring',
    line: 'His 100K plate from YouTube arrived on 19 December. He sent us the box the same day.',
    img: '/guide/_shared/proof/rich-plate.jpg',
    alt: "Rich's message: Bro I just want to thank you for this mentoring... I received the yt plate of 100k today, above the unopened YouTube box",
  },
  // Added 2026-12-21. His WhatsApp to Kevis, Wed 20 May: the Silver Creator Award letter and play button, his name on
  // it whited out.
  // Added 2026-12-27 (CLOCK page, "no client names"). Sasha's Studio, 26 Feb to 25 Mar 2026, a frame of kevis_sasha_raw in
  // the proof library. "On my 10th video, I reached the 1K and even more than necessary watch hours", then "eight, nine
  // days". Revenue box blurred. The marks under the chart are upload days.
  client_ten: {
    id: 'client_ten',
    who: 'One of our clients',
    line: 'They reached 1,000 subscribers and the watch hours on video ten. This is a month from their Studio, with uploads on eight days: 1,364,468 views.',
    img: '/guide/_shared/proof/client-ten.jpg',
    alt: "A client's YouTube Studio, 26 February to 25 March 2026: 1,364,468 views, 60.8K watch hours, +4.4K subscribers, uploads marked on eight days, revenue blurred",
  },
  // The same screen as leandro_views, for pages that name no clients.
  client_month: {
    id: 'client_month',
    who: 'Another client',
    line: '236.9K views in 28 days, on their own channel insights.',
    img: '/guide/_shared/proof/leandro-insights.jpg',
    alt: "A client's channel insights: 236.9K views in 28 days",
  },
  bara: {
    id: 'bara',
    who: 'Bara',
    line: 'His Silver Creator Award for 100,000 subscribers, and a call just to say thank you.',
    img: '/guide/_shared/proof/bara-playbutton.jpg',
    alt: "Bara's WhatsApp, Wed May 20: YouTube's Silver Creator Award letter and play button for passing 100,000 subscribers, then: Just wanted to call and say thank you",
  },
};

export const PROOF_NOTE =
  'Real client results, with their channel details blurred. Examples, not typical results: most channels take longer, and plenty of people who try this never earn from it. No earnings are guaranteed.';
