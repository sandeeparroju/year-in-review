// ============ EDIT YOUR STORY HERE ============
// m: month, t: title, l: one line on why it mattered,
// n: optional number, u: label for the number, e: emoji, h: colour hue (0-360),
// flip: optional tap-to-reveal card { hint, back }
export const OWNER = 'Your Name';

export const MOMENTS = [
  { m: 'January', t: 'The 90-day plan', l: 'I wrote three goals on a sticky note and stuck it above my desk.', n: 3, u: 'goals', e: '🎯', h: 265 },
  { m: 'March', t: 'First open-source pull request', l: 'A tiny docs fix, merged in a day. It made the whole ecosystem feel reachable.', n: 1, u: 'merged PR', e: '🌱', h: 150 },
  { m: 'April', t: 'The 24-hour hackathon', l: 'We started with an idea and a pizza box, and finished with a working demo.', n: 24, u: 'hours', e: '⚡', h: 35,
    flip: { hint: 'Tap the sticky note', back: '“Ship something small every week.” The goal that quietly shaped everything after.' } },
  { m: 'June', t: 'Learning to build with AI', l: 'I stopped just using AI tools and started designing with them.', n: 12, u: 'prototypes built', e: '🤖', h: 200 },
  { m: 'August', t: 'Mentoring moment', l: 'Helping a first-year debug their first project reminded me why I love this.', n: 5, u: 'people mentored', e: '🤝', h: 320 },
  { m: 'October', t: 'Shipped to real users', l: 'The first time a stranger used something I made, I refreshed the analytics page ten times.', n: 1000, u: 'visitors', e: '🚀', h: 15 },
  { m: 'December', t: 'Telling the story', l: 'Turning a year of messy notes into one page I’m proud to share.', n: 7, u: 'moments, one page', e: '✨', h: 275 },
];

export const EMOJI = ['🔥', '👏', '💡', '❤️'];
