# Brief: how to read a nutrition label (pamphlet)

- **Style:** pamphlet (`library/shells/pamphlet.js`; contract in `library/STYLES.md`; example `library/pieces/negroni-pamphlet/`). Built from this document alone (`text` is its own id). It must print to one or two sheets (Letter and A4).
- **Look (assigned; don't change it):** a supermarket shelf. The hero object is a faithful drawing of the US Nutrition Facts label (black on white, heavy rule lines, bold condensed sans like "Archivo Narrow"/"Archivo Black", exactly the FDA layout as the document describes it, with the sample lasagna numbers the document uses). Around it, shelf-edge price tags as the callout cards (yellow #FFD23F tags with a black barcode strip, red #E4002B "SALE"-style flags for "get less of", green #00A651 for "get more of"), a cereal-box blue #1A4D8F for section heads. Body font "Inter" or "Work Sans". Paper: white and very pale grey, no beige.
- **The one device carried through:** the label itself, with numbered price-tag callouts pointing at its lines in reading order (1 servings → 7 putting it together). Every section's picture is a crop or zoom of that same label plus its tag.
- **Method per section:**
  - 1 Servings: the label's top block highlighted; two cup icons when "two servings, double everything".
  - 2 Calories: the big calorie line; 280 × 4 servings = 1,120 as four stacked boxes.
  - 3 %DV: a 0-100% scale bar with a 5% "low" zone and a 20%+ "high" zone; sodium's 37% marker lands in high; two servings = 74%.
  - 4 Less of: the three lines (saturated fat, sodium, added sugars) with red tags; added sugars shown nested inside total sugars.
  - 5 More of: the five lines with green tags; calcium 25%, fiber 14%.
  - 6 Footnote: the bottom block highlighted, "2,000 calories a day".
  - 7 Putting it together: one serving vs two servings side by side (4.5 g / 23% vs 9 g / 46%).
- **Motion on screen:** each section's picture builds in reading order (tags slide onto the shelf edge, highlights sweep down the label).
- **Sources:** `fx()` the FDA facts (ids in `sources.json`); the source list prints on the sheet.
