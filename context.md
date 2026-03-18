Here's the redesign direction prompt:

---

# FundFlow Dashboard — Redesign Brief

## The Core Problem

The current build looks exactly like what an AI generates when given a spec: every element gets a border, every section gets a label, every color gets used, every number gets equal weight. The result is visual noise — the eye has nowhere to rest and nothing feels important. A real senior designer would make ruthless hierarchy decisions. Most things should disappear so the critical things dominate.

---

## Remove the Sidebar Entirely

The sidebar is taking up 200px of horizontal space and doing nothing useful. Navigation in a single-view dashboard is a vestigial pattern borrowed from multi-page apps. Kill it completely. Replace it with a slim top navigation bar that has 4–5 text links. When the dashboard has one primary job — show investigators what needs attention — navigation is almost never the bottleneck. The space you recover makes every data panel breathe.

---

## Typography: One Font, Used Well

Replace IBM Plex Mono with **Geist** (by Vercel) or **Inter** — but use it with real typographic intention, not just slapping it on everything. The problem isn't which font you pick, it's that every piece of text is the same visual weight right now. The redesign needs a clear 3-level hierarchy:

- **Level 1 — Signal numbers** (1,527 / 0.94 / ₹1,04,074): these should be large, 32–40px, light weight (300–400), and nearly the only thing that reads at a glance. Numbers that matter should look calm and confident, not bold and alarming.
- **Level 2 — Context labels**: 11px, all-caps, wide letter-spacing, color #9CA3AF. These exist to whisper what the number means, not to compete with it.
- **Level 3 — Supporting detail**: 12–13px, normal weight, color #6B7280. Everything else.

Monospace fonts should be used only where they genuinely help — account IDs (so characters align), transaction hashes, timestamps. Not for general UI text.

---

## Color: Subtract Until It Hurts

The current palette has crimson, amber, teal, indigo, blue all appearing simultaneously. Every section announces itself. When everything has color, nothing has priority.

The redesign should be **90% neutral, 10% color**. Start with this mental model:

- The page background: `#FAFAFA`
- All cards: `#FFFFFF`
- All text: two shades of near-black (`#111827` primary, `#6B7280` secondary)
- Borders: **none** except a single `1px solid #F3F4F6` where you absolutely need separation — and even then, question whether whitespace alone could do the job

Then color appears in exactly three situations:
1. **Risk severity** — one color, three intensities. Use a single red ramp (`#FEE2E2` bg / `#EF4444` text for HIGH, desaturate down from there for MEDIUM and LOW). Not three separate colors.
2. **A selected / active state** — a single accent, used sparingly. Something like `#2563EB` at low opacity for the selected row highlight and the active nav link. Nowhere else.
3. **The SHAP bars** — two colors only: red for fraud-pushing features, a muted sage green for fraud-suppressing ones. No other chart colors.

The current KPI cards each have a different accent color. Make them all the same. The number's magnitude communicates urgency — color should not be doing that work redundantly.

---

## Cards: Lose the Borders

Every card currently has `border: 1px solid #E4E6ED` plus `box-shadow`. That's two visual containers fighting each other. Pick one or neither. The modern approach is:

- Cards sit on a `#FAFAFA` page background
- Cards are `#FFFFFF` with `box-shadow: 0 1px 2px rgba(0,0,0,0.05)` — barely perceptible lift
- No border whatsoever
- Corner radius `12px` — slightly more generous than 8px, feels contemporary not boxy

Inner sections within cards should be separated by whitespace and a faint `#F9FAFB` background tint, never by another border. Borders within borders create visual claustrophobia.

---

## KPI Strip: Let the Numbers Breathe

Currently four equal-weight cards with labels, big numbers, delta text, and a colored accent bar. Every element competing.

Redesign approach: remove the card containers entirely. Place the four metrics as a horizontal strip directly on the page background, separated only by generous spacing. No border, no background, no card. Just:

```
HIGH RISK          ACTIVE ALERTS      CYCLE ALERTS       ML AVG SCORE
1,527              890                860                0.270
↑ 12.3% today      medium risk        round-trip         across 10K accts
```

Each metric is a 3-line text stack. The big number (36px, weight 300) is the only large element on the page above the fold. Risk severity is communicated through the delta text only — not through card colors. This creates instant visual clarity: investigators see the number, then read down for context.

---

## Alert Table: Rethink Information Density

The current table shows 6 columns of equal visual weight. An investigator looking at this doesn't know where to start. The redesign should answer one question first: **which account needs attention right now?**

Collapse to 4 columns with deliberate weight:
- **Account** — slightly larger, `#111827`, this is the primary identifier
- **Risk score** — the only column with a visual element (the thin bar). Make the bar taller, 6px, and let it be the most visually prominent thing in the row
- **Pattern** — small pill, muted. One of five patterns, but they don't all need to be different colors. Just a neutral `#F3F4F6` pill with dark text. Color only appears here for HIGH risk patterns
- **Status** — single pill (HIGH / MEDIUM / LOW), one red ramp only

Remove the Cycle Alerts and Tx Sent columns from the default view. Move them to the expanded drawer. The table's job is triage — which accounts, in what order. Details come after the investigator selects one.

Row height should be generous — 52px minimum. Compressed rows feel like a spreadsheet. The selected row gets a very subtle `#EFF6FF` background and a 2px `#2563EB` left border. No other decoration.

---

## The Detail Drawer: Show the Story, Not the Stats

Currently the drawer shows 6 small stat boxes. It reads like a data sheet, not an investigation aid. An investigator opening this drawer wants to understand what's suspicious — not read numbers in a grid.

Redesign it as a horizontal split:

**Left half — narrative summary:**
Structure the information as prose-adjacent blocks. First: a single sentence explaining why this account was flagged, generated from the SHAP data. Second: the fund flow trace rendered as a visual timeline, not a list. Show the hops as nodes connected by lines with amounts annotated on the connecting arrows. This makes round-tripping immediately visible as a shape (a loop) rather than as rows of text.

**Right half — SHAP impact:**
Keep the bar chart but make it larger, more generous. Each feature row should be 36px tall. The bar fills from left edge, red for fraud-contributing, a desaturated green for suppressing. No border on the bars. Feature names in 12px normal weight. The impact value on the right in monospace. This is the ML highlight — give it room.

---

## Charts Row: One Good Chart is Worth Three Mediocre Ones

Currently there are three chart panels side by side. The network canvas in the third panel looks like a dot-and-line diagram with no real signal. Remove it or replace it with something useful.

Keep two charts:
1. **Score distribution** — but make it a smooth area chart instead of bars. Fill below the line with a very light red gradient. The x-axis threshold (0.6) should have a vertical dashed line labeled "Investigation threshold." This turns a histogram into a story.
2. **Pattern breakdown** — instead of a donut chart, use a simple horizontal bar chart. Five patterns, five bars, all the same color with varying lengths. Add the count and percentage inline at the end of each bar. This is more readable than a donut at this information density.

Drop the risk heatmap. It looks impressive but communicates nothing actionable to an investigator. The space is better used by giving the two remaining charts more vertical room.

---

## Spacing System: Apply Consistently

Right now spacing is inconsistent — some elements feel cramped, others too spread. Set a strict 8px base grid and use only multiples:

- Between major page sections: `32px`
- Between cards in a row: `16px`
- Card internal padding: `20px 24px`
- Between a label and its value: `4px`
- Between table rows: implied by `52px` row height, no explicit gap

---

## The Overall Feeling to Aim For

Reference: Linear's issue tracker, Vercel's analytics dashboard, Stripe's dashboard. These feel calm and competent. Information is present but it doesn't shout. You trust the interface because it doesn't feel desperate to prove it's powerful.

The current dashboard is trying to look like a serious financial intelligence tool by adding more colors, more borders, more labels. A genuinely serious tool does the opposite — it removes everything that doesn't carry information, lets the data speak in a quiet environment, and reserves visual emphasis for the one or two things that actually require action right now.

The redesign should feel like it was built by someone who had strong opinions about what to remove, not what to add.