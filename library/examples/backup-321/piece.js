// "Back up your computer (3-2-1)", as a CHECKLIST (shells/checklist.js). Look: a library card catalogue (oak drawers, brass label
// holders, typed index cards with red and blue ruling, rubber stamps). The text is document.md in this folder; every numbered
// item is a tick-off step. Device: three index cards = three copies, filed in three drawers.
import * as S from './scenes.js';
import { fx } from '../../kit/sources.js';

// on a phone each step crops to the card and the picture under it (the cabinet is the right-hand column)
const step = (title, html, range) => ({ title, html, range, focus: [20, 30, 650, 750] });
const rg = (n, k) => [k / n, (k + 1) / n];

const piece = {
  id: 'backup-321',
  style: 'checklist',
  lookName: 'Card catalogue',
  board: { art: 7, creativity: 6, motion: 7 },
  title: 'Back up your computer (3-2-1)',
  short: 'Back up your computer',
  source: 'Made with Visualize Anything from a written setup how-to on backing up a computer with the 3-2-1 rule.',
  fonts: ['Libre+Franklin:wght@400;600;700;800', 'Courier+Prime:wght@400;700'],
  theme: { ink: '#222222', accent: '#C0392B', ok: '#2C5DA0', muted: '#4A5160', cardBg: '#FFFFFF', cardBorder: '#222222', font: "'Libre Franklin', system-ui, sans-serif", mono: "'Courier Prime', 'Courier New', monospace", head: "'Libre Franklin', system-ui, sans-serif" },
  css: `
.hero{background:#EEF0F2}
.hero h1{letter-spacing:-.01em;font-size:clamp(34px,4.6vw,64px)}
.sub{color:#4A5160;font-weight:500;font-style:italic;font-size:clamp(16px,1.7vw,20px);max-width:34em}
.kicker,.phase,.cue,.bt,.bc,.copy,.showpic,.reset,.sn,.gnum,.gprog b{letter-spacing:.06em;text-transform:uppercase}
.kicker{color:#C0392B}
.step.done .row{background:#E8EEF8;border-color:#2C5DA0}
.step.done h3{color:#2C5DA0}.step.done h3 .tt{text-decoration-color:#2C5DA0}
.step.done .tick .ring{fill:#2C5DA0}
.grp.complete .gprog i{background:#2C5DA0}
#g1{--acc:#C0392B}#g2{--acc:#2C5DA0}#g3{--acc:#8A5C31}#g4{--acc:#C0392B}#g5{--acc:#2C5DA0}
.token{filter:none}
.token svg text{display:none}
.token::after{content:'';position:absolute;left:6px;top:8px;width:22px;height:14px;background:#F6EBCB;border:2px solid #222;border-top-color:#C0392B;border-radius:2px}
.detail{font-size:17px}
`,
  hero: {
    bg: '#EEF0F2',
    kicker: 'A HOW-TO, TO TICK OFF',
    title: 'Back up your computer (3-2-1)',
    sub: "A short setup how-to, written from widely published guidance (the 3-2-1 rule, and Apple's and Microsoft's own support pages), in our own words.",
    lede: '<p>One day your computer will fail, get lost, or be locked by a thief. A backup is how that day stays a small annoyance instead of a disaster. The classic recipe is called 3-2-1, and you can set it up in an afternoon. Tick each step as you go.</p>',
    cue: 'Tick each step as you do it: it crosses off and its picture plays. Tick it again to undo.',
    scene: S.hero,
  },
  sections: [
    { phase: 'Step by step', head: 'Understand 3-2-1', bg: '#FFFFFF', scene: S.understand, steps: [
      step('Learn the rule', `<p>Learn the rule: keep ${fx('three copies of your files, on two different kinds of storage, with one copy kept somewhere else', 'wiki-321')}.</p>`, rg(4, 0)),
      step('Count the first copy', '<p>Count your working files as the first copy, which means you need only two more.</p>', rg(4, 1)),
      step('Know why each number matters', `<p>Remember why each number matters: more copies survive more accidents, different kinds of storage rarely fail the same way, and ${fx('a copy in another place survives fire and theft', 'wiki-offsite')}.</p>`, rg(4, 2)),
      step('Pick your key folders', '<p>Pick the folders that matter most, usually documents, photos and anything you could not make again.</p>', rg(4, 3)),
    ] },
    { phase: 'Step by step', head: 'Copy one: on your computer', bg: '#EEF0F2', scene: S.copyOne, steps: [
      step('Keep copy one tidy', '<p>Treat the files on your computer as copy number one, and keep them tidy in the folders you chose.</p>', rg(2, 0)),
      step('Remember: not a backup yet', '<p>Remember that this copy is not a backup by itself, because if the computer dies, it dies too.</p>', rg(2, 1)),
    ] },
    { phase: 'Step by step', head: 'Copy two: a second device', bg: '#FFFFFF', scene: S.copyTwo, steps: [
      step('Plug in an external drive', '<p>Plug in an external drive that has more room than your files take up, and let your computer set it up for backups.</p>', rg(4, 0)),
      step('Mac: turn on Time Machine', `<p>On a Mac, turn on Time Machine and choose that drive; ${fx('it then backs up automatically, with hourly, daily and weekly copies', 'apple-tm-drive,apple-tm-schedule')}.</p>`, rg(4, 1)),
      step('Windows: turn on File History', `<p>On Windows, turn on File History and choose the drive; ${fx('it saves copies of your files on a regular schedule', 'ms-fh')}.</p>`, rg(4, 2)),
      step('Leave it on automatic', '<p>Leave the setting on automatic, so the backup does not depend on you remembering.</p>', rg(4, 3)),
    ] },
    { phase: 'Step by step', head: 'Copy three: somewhere else', bg: '#EEF0F2', scene: S.copyThree, steps: [
      step('Sign up for a cloud service', `<p>Sign up for a cloud backup or storage service, ${fx('which keeps your files in another place by design', 'wiki-cloud')}.</p>`, rg(3, 0)),
      step('Choose folders, start the upload', '<p>Choose the folders to send to the cloud, and let the first upload run; it can take days, so leave the computer on and connected.</p>', rg(3, 1)),
      step('Switch on automatic uploads', '<p>Switch on automatic uploads, so new files follow without any effort from you.</p>', rg(3, 2)),
    ] },
    { phase: 'Step by step', head: 'Check it works', bg: '#FFFFFF', scene: S.checkIt, steps: [
      step('Delete a file, then restore it', '<p>Pick one file, delete it on purpose, and restore it from each backup to prove that the copies are real.</p>', rg(2, 0)),
      step('Set a repeat reminder', '<p>Put a repeat reminder in your calendar, every few months, to check that the drive is connected and the cloud is up to date.</p>', rg(2, 1)),
    ] },
  ],
  finale: { head: 'The short version', bg: '#EEF0F2', text: '<p>Keep three copies of what matters, on two kinds of storage, with one away from home. Set both backups to run by themselves, then prove they work by restoring a file.</p>', scene: S.finale },
};
export default piece;
