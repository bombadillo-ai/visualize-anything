// "A tool library for our street", as a PROJECT BRIEF (shells/brief.js). Look: a workshop shadow board. The text is document.md in
// this folder, used word for word. The numbers (25, 40, 7, 8) are the plan's own targets, and the page says so, as the document does.
import * as S from './scenes.js';

const piece = {
  id: 'tool-library-brief',
  style: 'brief',
  lookName: 'Shadow board',
  board: { art: 5, creativity: 5, motion: 5 },
  title: 'A tool library for our street: the plan on one page',
  short: 'Tool library plan',
  source: "Made with Visualize Anything from a written project brief for a shared street tool library. The numbers are the plan's own targets, not data from anywhere else.",
  hero: {
    kicker: 'Project brief',
    chips: ['25 households', '40 tools', '8 weeks'],
    title: 'A tool library for our street',
    lede: "<p>An example project brief: a group of neighbours setting up a shared tool library. The numbers are the plan's own targets, not data from anywhere else.</p>",
    bg: '#FFFBEA',
    scene: S.hero,
  },
  blocks: [
    {
      id: 'done', label: 'Done', head: 'What done looks like', layout: 'wide', bg: '#FFFFFF', scene: S.done,
      intro: '<p>Twenty-five households share forty tools from one shed. Anyone on the street can borrow a tool for up to a week, free, by booking it on a shared sheet. Nobody needs to buy a drill they will use twice a year. The library opens in eight weeks.</p>',
      stats: [
        { value: 25, label: 'households signed up.' },
        { value: 40, label: 'tools on the shelves.' },
        { value: 7, label: 'days: the longest loan.' },
        { value: 8, label: 'weeks to opening day.' },
      ],
    },
    {
      id: 'why', label: 'Why', head: 'Why it matters', layout: 'split', bg: '#FFF6CC', scene: S.why,
      intro: '<p>Most household tools sit unused almost all the time. Sharing them saves each household money and space, and it gives neighbours a reason to meet.</p>',
    },
    {
      id: 'how', label: 'How', head: 'How borrowing works', layout: 'wide', bg: '#EEF1F3', scene: S.how,
      intro: '<p>Borrowing has four steps, the same every time:</p>',
      steps: [
        { title: 'Book', html: '<p>Find the tool on the shared sheet and put your name and dates against it.</p>', at: [0.02, 0.24] },
        { title: 'Collect', html: '<p>Pick it up from the shed with the code lock. The code goes only to members.</p>', at: [0.26, 0.5] },
        { title: 'Use', html: '<p>Keep it for up to seven days.</p>', at: [0.52, 0.74] },
        { title: 'Return', html: '<p>Clean it, put it back on its marked hook, and tick it in on the sheet.</p>', at: [0.76, 0.98] },
      ],
      outro: '<p>If a tool comes back broken, tell the coordinator. Nobody pays for normal wear; a member who loses a tool replaces it.</p>',
    },
    {
      id: 'who', label: 'Who', head: 'Who does what', layout: 'flip', bg: '#FFFFFF', scene: S.who,
      roles: [
        { head: 'Coordinator:', html: 'runs the sheet, sends the shed code to new members, chases late returns.' },
        { head: 'Shed keeper:', html: 'keeps the shed tidy, checks the tools once a month, fixes small things.' },
        { head: 'Treasurer:', html: 'looks after the small fund for repairs and new tools.' },
        { head: 'Every member:', html: 'books before borrowing, returns on time, reports damage.' },
      ],
    },
    {
      id: 'need', label: 'Need', head: 'What we need', layout: 'split', bg: '#E6EEF2', scene: S.need,
      cards: [
        { head: 'The shed.', html: 'One garden shed, offered by number 14, with a code lock and a set of marked hooks and shelves.' },
        { head: 'The starter tools, donated by members:', html: 'a drill and bits, a ladder, a hedge trimmer, a pressure washer, a wallpaper steamer, a set of clamps, a tile cutter, a sewing machine.' },
        { head: 'To buy from the fund:', html: 'the code lock, hooks and shelving, labels, and a first-aid kit.' },
      ],
    },
    {
      id: 'plan', label: 'Plan', head: 'The plan, week by week', layout: 'wide', bg: '#FFFFFF', scene: S.plan,
      cards: [
        { head: 'Weeks 1 and 2: sign people up.', html: 'Put a note through every door and hold one meeting on the street.', at: [0.08, 0.26] },
        { head: 'Weeks 3 and 4: collect tools.', html: 'Members list what they can give; the shed keeper checks each tool works.', at: [0.26, 0.44] },
        { head: 'Weeks 5 and 6: set up the shed.', html: 'Fit the lock, hooks and shelves; label every place.', at: [0.44, 0.62] },
        { head: 'Week 7: build the sheet.', html: 'One row per tool, with a photo and its rules.', at: [0.62, 0.8] },
        { head: 'Week 8: opening day.', html: 'A table outside the shed, tea, and the first loans.', at: [0.8, 0.98] },
      ],
    },
    {
      id: 'risks', label: 'Risks', head: "Risks, and what we'll do", layout: 'wide', bg: '#EEF1F3', scene: S.risks,
      pairs: [
        { risk: 'Tools come back late.', html: 'The coordinator sends one reminder; after two late returns, a member waits a month before borrowing again.', at: [0.2, 0.42] },
        { risk: 'A tool breaks.', html: 'The repair fund pays; the shed keeper decides whether to fix or replace it.', at: [0.5, 0.72] },
        { risk: 'Interest fades.', html: "A short message every month: what's new on the shelves, and which tools were borrowed most.", at: [0.78, 0.98] },
      ],
    },
    {
      id: 'short', label: 'The short version', head: 'The short version', bg: '#26323F', dark: true,
      intro: '<p>Forty donated tools in one locked shed, shared by twenty-five households, booked on one sheet, borrowed for up to a week. Four roles keep it running. It opens in eight weeks.</p>',
    },
  ],
};
export default piece;
