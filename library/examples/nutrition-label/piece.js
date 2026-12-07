// Piece: How to read a nutrition label, as a PAMPHLET. Look: a supermarket shelf. The one device is the label itself,
// cropped and tagged in every picture; yellow shelf-edge price tags (numbered 1 to 7), red LESS and green MORE flags.
import * as S from './scenes.js';
import { fx } from '../../kit/sources.js';

export default {
  id: 'nutrition-label',
  style: 'pamphlet',
  lookName: 'Supermarket shelf',
  board: { art: 7, creativity: 6, motion: 6 },
  title: 'How to read a nutrition label',
  source: 'Made with Visualize Anything from a short guide to the US Nutrition Facts label, written from the FDA’s own explanation in our own words. Amounts the guide does not use are left as grey blanks.',
  fonts: ['Archivo+Narrow:wght@400;600;700', 'Archivo+Black', 'Inter:wght@400;500;600;700'],
  theme: { desk: '#1A4D8F', paper: '#FFFFFF', ink: '#111111', accent: '#1A4D8F', accent2: '#E4002B', muted: '#4A5560', rule: '#111111',
    headFont: "'Archivo Narrow', 'Arial Narrow', Arial, sans-serif", bodyFont: "'Inter', Arial, sans-serif", bodySize: '14px', phoneSize: '16px', headCase: 'uppercase' },
  extraCss: `
.sheet{background:var(--paper)!important;hyphens:none!important}.sheet *{hyphens:none!important}.sheet:after{filter:grayscale(1);opacity:.5}
h1{font-family:'Archivo Black','Arial Black',Impact,sans-serif!important;font-weight:400!important;letter-spacing:0!important;line-height:1.02!important;text-transform:none!important}
.kicker{font:700 17px 'Archivo Narrow',Arial,sans-serif!important;text-transform:uppercase;letter-spacing:.14em;color:var(--accent2)!important}
.sub{color:var(--accent)!important}
.blk h2{font-size:23px!important}
.num{background:var(--ink)!important;color:#fff!important}
.pic{border-color:var(--ink)!important}
.row.shelf{margin:-4px -32px 20px;padding:0;height:34px;background:#FFD23F;border-top:3px solid #111;border-bottom:3px solid #111;position:relative;display:block}
.row.shelf:before{content:'';position:absolute;left:32px;right:32px;top:6px;bottom:6px;background:repeating-linear-gradient(90deg,#111 0 3px,transparent 3px 5px,#111 5px 6px,transparent 6px 9px,#111 9px 13px,transparent 13px 15px,#111 15px 16px,transparent 16px 20px)}
.row.shelf:after{content:'';position:absolute;right:0;top:0;bottom:0;width:30%;background:linear-gradient(90deg,transparent,#E4002B 25%,#E4002B);opacity:.0}
.row.shelf h2{display:none}
.row.body .col>.fig{flex:1 1 auto;display:flex;flex-direction:column}.row.body .col>.fig .pic{flex:1 1 auto;display:flex;align-items:center}
.row.masthead .col>.fig:last-child{margin-top:8px}
.row.body .txt{border-top:4px solid var(--ink);padding-top:8px}
.callout.ink{background:var(--ink)}.callout.accent{background:var(--accent)}
.lede em{color:var(--muted)}
.blk strong.low{color:#00A651}
@media (max-width:720px){.row.shelf{margin:0 -16px 14px}.row.shelf:before{left:16px;right:16px}}
`,
  rows: [
    { cls: 'masthead', cols: [
      { span: 3, blocks: [{ kind: 'title', kicker: 'A shelf-edge guide', title: 'How to read a nutrition label', sub: 'Seven steps, top to bottom',
        html: `<p><em>A short guide to the US Nutrition Facts label, written from the US Food and Drug Administration’s own explanation, in our own words. The numbers come from the FDA’s sample label for frozen lasagna.</em></p><p>Almost every packaged food in the United States carries a Nutrition Facts label, and most of us glance at it without really reading it. The label is built to be ${fx('read from the top down, in a fixed order', 'fda-order')}. Learn the order and a quick look turns into a quick decision.</p>` },
        { kind: 'pic', scene: S.key, label: 'Key to the shelf tags', frame: 'none', ms: 2600, cls: 'keyfig' }] },
      { span: 3, blocks: [{ kind: 'pic', scene: S.hero, label: 'The label with seven tags in reading order', frame: 'none', ms: 3200 }] },
    ] },
    { cls: 'shelf', cols: [{ span: 6, blocks: [{ kind: 'html', html: '' }] }] },
    { cls: 'body', cols: [
      { span: 2, blocks: [
        { kind: 'text', num: 1, head: 'Start with the servings', html: `<p>The first thing to check is how many servings are in the package and how big one serving is. ${fx('Serving sizes are standardised', 'fda-units,fda-notrec')}, so similar foods are easy to compare, and they are given in familiar units such as cups or pieces, followed by the metric amount. The serving size shows what people typically eat or drink. It is not a recommendation of how much you should eat or drink.</p><p>Every number on the label is for one serving. In the FDA’s sample, one serving of lasagna is one cup. If you eat two cups, you have eaten two servings, so ${fx('you double everything', 'fda-double')}: the calories, the nutrient amounts and the percentages.</p>` },
        { kind: 'pic', scene: S.servings, label: '1 Servings: one cup, or two', frame: '#EEF2F6', ms: 3200 },
      ] },
      { span: 2, blocks: [
        { kind: 'text', num: 2, head: 'Then the calories', html: `<p>Calories measure how much energy you get from one serving. In the sample, one serving has ${fx('280 calories', 'fda-cal,fda-2000')}. The whole package holds four servings, so eating all of it means 1,120 calories. The FDA uses 2,000 calories a day as a general guide for nutrition advice, though your own needs may be higher or lower, depending on your age, sex, height, weight and physical activity.</p>` },
        { kind: 'pic', scene: S.calories, label: '2 Calories: 280 times four', frame: '#EEF2F6', ms: 3400 },
      ] },
      { span: 2, blocks: [
        { kind: 'text', num: 3, head: 'Percent Daily Value', html: `<p>The % Daily Value, or %DV, is ${fx('the percentage of the Daily Value for a nutrient that one serving gives you', 'fda-dv,fda-math')}. The Daily Values are reference amounts of nutrients to eat, or not to go over, each day. You do not need to work out any percentages yourself, because the label does the maths. It puts every nutrient on the same scale for the day, from 0 to 100 percent.</p><p>Here is the quick guide. <strong>${fx('Five percent DV or less per serving is low. Twenty percent DV or more per serving is high.', 'fda-5-20,fda-sodium')}</strong> In the sample, sodium is 37 percent DV, which makes the lasagna a high-sodium food. Two servings would give 74 percent of the day’s sodium.</p>` },
        { kind: 'pic', scene: S.dv, label: '3 Percent Daily Value: low, high, and sodium', frame: '#EEF2F6', ms: 3400 },
      ] },
    ] },
    { cls: 'body', cols: [
      { span: 2, blocks: [
        { kind: 'text', num: 4, head: 'Nutrients to get less of', html: `<p>Saturated fat, sodium and added sugars are ${fx('the nutrients the FDA says to get less of', 'fda-less,fda-less2,fda-risk')}. Americans generally eat too much of them. The FDA links too much saturated fat and sodium to a higher risk of some health conditions, such as cardiovascular disease and high blood pressure.</p><p>${fx('Added sugars are the sugars put in during processing, plus table sugar, syrups, honey and concentrated juices.', 'fda-addedsugar,fda-totalsugar')} They sit inside the line for total sugars, which also counts the sugar found naturally in milk and fruit. For these three nutrients, a lower %DV is the better direction.</p>` },
        { kind: 'pic', scene: S.less, label: '4 Get less of: three lines, one nested', frame: '#FDEEF0', ms: 3400 },
      ] },
      { span: 2, blocks: [
        { kind: 'text', num: 5, head: 'Nutrients to get more of', html: `<p>Dietary fiber, vitamin D, calcium, iron and potassium are ${fx('the nutrients the FDA says to get more of', 'fda-more,fda-more2,fda-lasagna3,fda-lasagna2')}, because Americans generally do not get the recommended amount. For these five, a higher %DV is the better direction. In the sample, one serving of lasagna gives 25 percent DV of calcium and 14 percent of dietary fiber.</p>` },
        { kind: 'pic', scene: S.more, label: '5 Get more of: five lines', frame: '#EAF7EF', ms: 3200 },
      ] },
      { span: 2, blocks: [
        { kind: 'text', num: 6, head: 'The footnote at the bottom', html: `<p>The top of the label changes from food to food. The bottom does not. The footnote ${fx('explains what %DV means and names the calorie figure used for general nutrition advice', 'fda-footnote')}: 2,000 calories a day. It is a reminder that the percentages are a guide built on that one reference diet.</p>` },
        { kind: 'pic', scene: S.footnote, label: '6 Footnote: the same at the bottom', frame: '#EEF2F6', ms: 3400 },
      ] },
    ] },
    { cls: 'body', cols: [
      { span: 2, blocks: [
        { kind: 'text', num: 7, head: 'Putting it together', html: `<p>To compare two foods, make sure the serving sizes are the same, then compare their %DV lines. ${fx('Choose the one that is higher in the nutrients you want more of and lower in the ones you want less of.', 'fda-compare,fda-direction')}</p><p>Even a single food changes when you change the serving. In the FDA’s lasagna example, ${fx('one serving has 4.5 grams of saturated fat, which is 23 percent DV. Two servings have 9 grams, which is 46 percent DV.', 'fda-lasagna1,fda-claims')} The food has not changed, only the amount. The same rule works for claims such as “light” or “low”: rather than memorise what each word means, compare the %DV on the two labels.</p>` },
      ] },
      { span: 2, blocks: [
        { kind: 'pic', scene: S.compare, label: '7 Putting it together: one serving, two servings', frame: '#EEF2F6', ms: 3400 },
      ] },
      { span: 2, blocks: [
        { kind: 'callout', tone: 'accent', head: 'The short version', html: `<p><strong>Read the label from the top: servings first, then calories, then the %DV column. Five percent or less is low, twenty percent or more is high, and you want less of the first group and more of the second.</strong></p>` },
      ] },
    ] },
  ],
};
