// ============ EDIT YOUR STORY HERE ============
// m: month, t: title, l: one line on why it mattered,
// n: optional number, u: label for the number, e: emoji, h: colour hue (0-360),
// flip: optional tap-to-reveal card { hint, back }
export const OWNER = 'Sandeep Arroju';

export const MOMENTS = [
  { m: 'January', t: 'Going deep on Azure', l: 'I set out to understand cloud properly: how services fit together, how they’re secured, and how they run in production.', e: '☁️', h: 210 },
  { m: 'March', t: 'Automating the workflow', l: 'Workflows and Azure DevOps pipelines took the repetitive work off my plate, so changes could reach production faster and with fewer surprises.', e: '⚙️', h: 150 },
  { m: 'May', t: 'Reviewing pull requests', l: 'Reading other people’s code made me a better engineer. Good reviews catch bugs, share knowledge and keep the team moving.', e: '🔍', h: 35,
    flip: { hint: 'Tap the review comment', back: '“Review the code the way you’d want yours reviewed: clear, kind and specific.”' } },
  { m: 'July', t: 'Learning AI agents', l: 'I moved from using AI tools to understanding how agents plan, call tools and act, and what it takes to make them reliable.', e: '🤖', h: 275 },
  { m: 'September', t: 'A very important birthday', l: 'I celebrated my daughter’s birthday, and it was the best reminder of what all the work is for.', e: '🎂', h: 330 },
  { m: 'October', t: 'Shipping, one commit at a time', l: 'Small, steady commits added up. Writing, committing and improving code every week is what turned learning into real skill.', e: '🚀', h: 15 },
  { m: 'December', t: 'Telling the story', l: 'I built this page with React, Java and SQL to show what I learned this year and to share it with you.', n: 7, u: 'moments, one page', e: '✨', h: 265 },
];

export const EMOJI = ['🔥', '👏', '💡', '❤️'];
