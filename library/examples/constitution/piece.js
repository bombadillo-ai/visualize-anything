// "The Constitution's seven articles". Style: mixed (landing page, then one sheet per article, then a finale).
// Look: a quill on parchment with red wax seals; the one device is a three-part building of government (Congress, the
// President and the Courts as wings, the states as houses beneath, the Constitution as the foundation stone) whose lit part
// changes with each article. Board: Art 8, Creativity 7, Motion 7.
import * as S from './scenes.js';
import { fx } from '../../kit/sources.js';

const FELL = "'IM Fell English', Georgia, serif", CAS = "'Libre Caslon Text', Georgia, serif";
const INK = '#2B2118', RED = '#9E2B25';
const th = { headFont: FELL, headInk: INK, numInk: '#F6D9D2', numFont: FELL, cardFont: CAS };
const noise = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' seed='7'/><feColorMatrix values='0 0 0 0 .36  0 0 0 0 .26  0 0 0 0 .12  0 0 0 .26 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`;

export default {
  id: 'constitution',
  style: 'mixed',
  lookName: 'Quill on parchment, red wax seals',
  board: { art: 8, creativity: 7, motion: 7 },
  bleed: 0.12,
  title: 'The Constitution’s seven articles',
  source: 'Made with Visualize Anything from a long written explainer on the Constitution, written from the National Archives’ transcription and other widely published facts, in our own words. Quotes are the Constitution’s own words.',
  fonts: ['IM+Fell+English:ital@0;1', 'Libre+Caslon+Text:ital,wght@0,400;0,700;1,400'],
  typo: { display: FELL, accent: RED, kicker: FELL, kickerSize: '26px', subInk: '#5B4A38' },
  mixed: { paper: '#E7EDF4', grid: 'rgba(70,95,130,.13)', panel: '#FFFFFF', panelInk: INK, edge: '#5B4A38', accent: RED, labelFont: FELL, bodyFont: CAS, bodySize: '18px' },
  extraCss: `
body{font-family:${CAS}}
h1,h2,.kicker,.sub,.num{font-family:${FELL}}
.landing h1{letter-spacing:0;font-weight:400;font-size:clamp(44px,5.2vw,76px);white-space:nowrap}@media (max-width:860px){.landing h1{white-space:normal}}
.landing .lp-lede{max-width:44em;font-size:clamp(18px,1.5vw,20px)}.sheet h2{font-weight:400;letter-spacing:.01em}
.lp-lede p{margin:0 0 .6em}
.landing .feat .fscene,.sheet .panel .pscene{background:#F1E6CB ${noise};box-shadow:inset 0 0 70px rgba(120,90,40,.3)}
.feat{border-color:#5B4A38}.feat .feat-k{font-family:${FELL}!important;font-size:19px!important;letter-spacing:.04em}
.steps-head{align-items:center}
.sheet .num{display:inline-grid;place-items:center;flex:none;width:78px;height:78px;border-radius:50%;font:400 32px/1 ${FELL};letter-spacing:0;color:#F6D9D2;background:radial-gradient(circle at 35% 30%,#C9564A,#9E2B25 58%,#5E1A14);box-shadow:inset 0 0 0 5px rgba(0,0,0,.1),0 8px 12px -6px rgba(0,0,0,.55)}
.sheet .stamp{font-family:${FELL};border-radius:50%;padding:12px 20px;transform:rotate(-6deg)}
.panel.sp12:not(.wide):not(.big) .pwords{max-width:64em;margin:0 auto;padding:16px 26px 22px;font-size:20px}
.sheet .panel.wide{grid-template-columns:1fr 1fr}
.landing .lp-feats{grid-template-columns:repeat(12,1fr)}.landing .lp-feats .feat{grid-column:span 4}.landing .lp-feats .feat:nth-child(-n+4){grid-column:span 3}
@media (max-width:1060px){.landing .lp-feats .feat,.landing .lp-feats .feat:nth-child(-n+4){grid-column:span 6}.landing .lp-feats .feat:last-child{grid-column:span 12}}
@media (max-width:640px){.sheet .stamp{display:none}}
@media (max-width:860px){.landing .lp-feats .feat,.landing .lp-feats .feat:nth-child(-n+4),.landing .lp-feats .feat:last-child{grid-column:span 12}.sheet .panel.wide{grid-template-columns:1fr}}
.fin-sec h2{font-weight:400}.lit{font-family:${FELL};font-weight:400}
`,
  sections: [
    { type: 'landing', bg: '#FFFFFF', kicker: 'A LONG EXPLAINER', title: 'The Constitution’s seven articles', sub: 'A government, built one article at a time', cta: 'Start with the Preamble', cue: 'Seven articles, one building',
      lede: `<p>The Constitution of the United States is the plan for how the country's government works. It was ${fx('signed in Philadelphia on September 17, 1787', 'nara-signed')}.</p><p>It became binding when ${fx('the ninth state, New Hampshire, ratified it on June 21, 1788', 'nara-dates-ratified')}. And the new government began its work in March of 1789.</p><p>The whole thing is short enough to read in an afternoon, and most of it is organised into seven numbered parts, called articles.</p>`,
      feats: [
        { label: 'Article I · Congress', html: '<p>Article I comes first, and it is the longest. It creates the legislative branch, the part of government that makes the laws.</p>', scene: S.lpCongress },
        { label: 'Article II · The President', html: '<p>Article II creates the executive branch, the part that carries out the laws.</p>', scene: S.lpPresident },
        { label: 'Article III · The courts', html: '<p>Article III creates the judicial branch, the part that settles legal disputes.</p>', scene: S.lpCourts },
        { label: 'Article IV · The states', html: '<p>Article IV is about how the states treat one another.</p>', scene: S.lpStates },
        { label: 'Article V · Amendments', html: '<p>The authors knew the document would need changing, so Article V sets out how.</p>', scene: S.lpAmend },
        { label: 'Article VI · Supreme law', html: '<p>Article VI settles what happens when laws conflict.</p>', scene: S.lpSupreme },
        { label: 'Article VII · Ratification', html: '<p>The last article explains how the Constitution itself would take effect.</p>', scene: S.lpNine },
      ] },

    { type: 'sheet', stop: 'Preamble', stamp: 'Preamble', bg: '#EEF2F7', head: 'The Preamble', theme: th,
      panels: [{ span: 12, scene: S.preamble, html: `<p>Before the articles comes a single sentence that says what the document is for. It begins: "${fx('We the People of the United States', 'nara-preamble')}, in Order to form a more perfect Union, establish Justice, insure domestic Tranquility, provide for the common defence, promote the general Welfare, and secure the Blessings of Liberty to ourselves and our Posterity". It ends by saying that "the People" do ordain and establish this Constitution. The power, in other words, is said to come from the people, not from a king.</p>` }] },

    { type: 'sheet', stop: 'Congress', num: 'I', stamp: 'Article I', bg: '#E9EEF4', head: 'Article I: Congress', theme: th,
      panels: [
        { span: 12, scene: S.bldgI, html: `<p>It says that "All legislative Powers herein granted shall be vested in a Congress of the United States, which shall consist of a Senate and House of Representatives."</p>` },
        { span: 6, scene: S.chambers, html: `<p>Each house is built differently. The House of Representatives is chosen every second year, and each state gets seats according to its population. The Senate has ${fx('"two Senators from each State", who serve for six years', 'nara-senate')}, so every state has an equal voice there.</p>` },
        { span: 6, scene: S.billFlow, html: `<p>Congress is given a list of powers. It may ${fx('"coin Money", and it may "declare War"', 'nara-powers,nara-war')}. It also decides how laws are passed: a bill must pass both houses and then go to the President. If the President refuses to sign it, Congress can still pass it into law if two thirds of each house agree.</p>` },
      ] },

    { type: 'sheet', stop: 'President', num: 'II', stamp: 'Article II', bg: '#F1F4F8', head: 'Article II: The President', theme: th,
      panels: [
        { span: 12, scene: S.bldgII, html: `<p>Its first sentence is short: "The executive Power shall be vested in a President of the United States of America." ${fx('The President serves a term of four years', 'nara-art2')}, together with a Vice President.</p>` },
        { span: 12, wide: true, scene: S.checksII, html: `<p>The President has several jobs. He is named as "Commander in Chief of the Army and Navy". He may make treaties with other countries, but only with the "Advice and Consent of the Senate", and ${fx('two thirds of the senators present must agree', 'nara-treaties')}. He also nominates ambassadors and the judges of the Supreme Court, and the Senate must approve them. So each branch has a say in what the other does.</p>` },
      ] },

    { type: 'sheet', stop: 'Courts', num: 'III', stamp: 'Article III', bg: '#E9EEF4', head: 'Article III: The courts', theme: th,
      panels: [
        { span: 12, scene: S.courtsIII, html: `<p>It says that "The judicial Power of the United States, shall be vested in ${fx('one supreme Court', 'nara-art3')}, and in such inferior Courts as the Congress may from time to time ordain and establish." That means the Constitution creates only one court by name, the Supreme Court. Congress decides what lower courts to build under it.</p>` },
        { span: 12, wide: true, scene: S.tenureIII, html: `<p>The judges hold their offices ${fx('"during good Behaviour"', 'nara-good-behaviour')}, which means they are not appointed for a fixed term. The courts hear cases that arise under the Constitution and the laws of the United States, and cases between states, among others.</p>` },
      ] },

    { type: 'sheet', stop: 'States', num: 'IV', stamp: 'Article IV', bg: '#F1F4F8', head: 'Article IV: The states and each other', theme: th,
      panels: [
        { span: 12, scene: S.bldgIV, html: `<p>Its key rule is the first: "${fx('Full Faith and Credit', 'nara-faith')} shall be given in each State to the public Acts, Records, and judicial Proceedings of every other State." In plain words, a marriage license or a court judgment from one state has to be respected by the others.</p>` },
        { span: 12, wide: true, scene: S.newStatesIV, html: `<p>It also says how the country can grow. ${fx('"New States may be admitted by the Congress into this Union"', 'nara-newstates')}, though a new state cannot be carved out of an existing one without the consent of that state's legislature.</p>` },
      ] },

    { type: 'sheet', stop: 'Amending', num: 'V', stamp: 'Article V', bg: '#E9EEF4', head: 'Article V: Amendments', theme: th,
      panels: [
        { span: 6, scene: () => S.ladderStep(1), html: `<p>There are two steps. First, an amendment must be proposed. Congress can do it ${fx('"whenever two thirds of both Houses shall deem it necessary"', 'nara-art5-propose')}, or two thirds of the state legislatures can ask for a convention to propose changes.</p>` },
        { span: 6, scene: () => S.ladderStep(2), html: `<p>Second, the amendment must be ratified. That takes approval "${fx('by the Legislatures of three fourths of the several States', 'nara-art5-ratify')}, or by Conventions in three fourths thereof." The bar is deliberately high, so that the Constitution cannot be changed on a whim.</p>` },
      ] },

    { type: 'sheet', stop: 'Supreme law', num: 'VI', stamp: 'Article VI', bg: '#F1F4F8', head: 'Article VI: Supreme law', theme: th,
      panels: [
        { span: 12, scene: S.supremeVI, html: `<p>It says that "This Constitution, and the Laws of the United States which shall be made in Pursuance thereof; and all Treaties made, or which shall be made, under the Authority of the United States, shall be the ${fx('supreme Law of the Land', 'nara-supremacy')}." This is often called the supremacy clause. If a state law clashes with it, the Constitution wins.</p>` },
        { span: 12, wide: true, scene: S.noTestVI, html: `<p>The same article adds one more rule about public office: "${fx('no religious Test shall ever be required as a Qualification', 'nara-religious-test')} to any Office or public Trust under the United States."</p>` },
      ] },

    { type: 'sheet', stop: 'Beginning', num: 'VII', stamp: 'Article VII', bg: '#E9EEF4', head: 'Article VII: Ratification', theme: th,
      panels: [{ span: 12, wide: true, scene: S.nineVII, html: `<p>It says that "The Ratification of the ${fx('Conventions of nine States', 'nara-art7')}, shall be sufficient for the Establishment of this Constitution between the States so ratifying the Same." Nine of the thirteen states was enough to start, and New Hampshire's vote in 1788 was the ninth.</p>` }] },

    { type: 'sheet', stop: 'Amendments', stamp: 'Amendments', bg: '#F1F4F8', head: 'And then, the amendments', theme: th,
      panels: [
        { span: 6, scene: S.ledgerAm, html: `<p>The Constitution has been changed ${fx('twenty-seven times', 'wiki-27')}, always through the process in Article V.</p>` },
        { span: 6, scene: S.billRights, html: `<p>The first ten amendments, ${fx('added in 1791', 'wiki-bor')}, are known as the Bill of Rights. They were the price of getting the Constitution approved in the first place, since supporters had promised its critics that a list of protected rights would follow.</p>` },
      ] },

    { type: 'finale', bg: '#FFFFFF', head: 'The short version', scene: S.finale,
      text: 'The Constitution is seven articles: three that build the branches of government (Congress, the President and the courts), then rules for the states, for changing the document, for which law is highest, and for how it began. Twenty-seven amendments have been added since, the first ten being the Bill of Rights.' },
  ],
};
