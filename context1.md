Here's the updated prompt section to add to your Cursor build:

---

# Color & Typography Overhaul — Warm Stone System

## Replace All Colors With This Exact System

Remove every color token previously defined. Replace entirely with:

```css
/* globals.css */

@import url('https://fonts.googleapis.com/css2?family=Figtree:wght@300;400;500;600&family=Geist+Mono:wght@400;500&display=swap');

:root {
  /* Surfaces */
  --page-bg:        #F5F4F0;
  --card-bg:        #FDFCF9;
  --surface:        #EFEDE8;
  --surface-hover:  #E8E5DF;

  /* Borders — use sparingly */
  --border:         #E2DFD8;
  --border-strong:  #D4D0C8;

  /* Text */
  --text-primary:   #1C1917;
  --text-secondary: #78716C;
  --text-muted:     #A8A29E;
  --text-dim:       #C4BFB8;

  /* Risk — single red ramp, three intensities only */
  --risk-high:      #C2410C;
  --risk-high-bg:   #FFF1EC;
  --risk-high-border: #FFD4C0;

  --risk-medium:    #92400E;
  --risk-medium-bg: #FEFCE8;
  --risk-medium-border: #FDE68A;

  --risk-low:       #3D6B4F;
  --risk-low-bg:    #F0FDF4;
  --risk-low-border:#BBF7D0;

  /* Single accent — used only for selected state and active nav */
  --accent:         #44403C;
  --accent-bg:      #EFEDE8;
  --accent-strong:  #1C1917;

  /* ML / SHAP bars — two colors only */
  --shap-fraud:     #C2410C;
  --shap-safe:      #5C7A65;

  /* Shadows */
  --shadow-card:    0 1px 3px rgba(28, 25, 23, 0.06), 0 1px 2px rgba(28, 25, 23, 0.04);
  --shadow-drawer:  0 4px 16px rgba(28, 25, 23, 0.08);
}
```

---

## Typography — Full Replacement

```css
/* Base */
body {
  font-family: 'Figtree', sans-serif;
  font-size: 14px;
  line-height: 1.6;
  color: var(--text-primary);
  background: var(--page-bg);
  -webkit-font-smoothing: antialiased;
}

/* Apply Geist Mono only to these specific elements — nothing else */
.mono {
  font-family: 'Geist Mono', monospace;
}
```

**Strict font assignment rules:**

| Element | Font | Size | Weight | Color |
|---|---|---|---|---|
| Page title | Figtree | 20px | 500 | `--text-primary` |
| Section labels | Figtree | 11px uppercase | 500 | `--text-muted` |
| KPI numbers | Figtree | 36px | 300 | varies by metric |
| KPI delta text | Figtree | 12px | 400 | `--text-secondary` |
| Nav items | Figtree | 13px | 400 | `--text-secondary` |
| Table body text | Figtree | 13px | 400 | `--text-primary` |
| Table headers | Figtree | 10px uppercase | 500 | `--text-muted` |
| Account IDs | Geist Mono | 12px | 400 | `--text-primary` |
| Score values | Geist Mono | 13px | 500 | risk color |
| Amounts (₹) | Geist Mono | 13px | 400 | `--text-primary` |
| Timestamps | Geist Mono | 11px | 400 | `--text-muted` |
| SHAP labels | Geist Mono | 11px | 400 | `--text-secondary` |
| Pill text | Figtree | 10px uppercase | 500 | risk color |
| Drawer stat values | Geist Mono | 18px | 500 | `--text-primary` |
| Subtitles / metadata | Figtree | 12px | 400 | `--text-muted` |

---

## Cards — Exact Specification

```css
.card {
  background: var(--card-bg);
  border-radius: 12px;
  box-shadow: var(--shadow-card);
  border: none;   /* no border at all */
  padding: 20px 24px;
}

/* Inner surface — for hover rows, sub-panels, stat cells inside drawer */
.surface {
  background: var(--surface);
  border-radius: 8px;
  border: none;
}

/* Hover state for interactive surfaces */
.surface:hover {
  background: var(--surface-hover);
}
```

No card should have a visible border. The `box-shadow` alone separates card from page background. The warmth difference between `#F5F4F0` (page) and `#FDFCF9` (card) is subtle but sufficient.

---

## KPI Strip — Color Assignment

The four KPI numbers should use these specific colors from the warm stone system — not four different accent colors:

```
High Risk Accounts  →  --risk-high     #C2410C   (terracotta)
Active Alerts       →  --risk-medium   #92400E   (dark amber-brown)
Cycle Alerts        →  --text-primary  #1C1917   (near black — neutral fact)
ML Avg Score        →  --text-primary  #1C1917   (near black — neutral fact)
```

Only the two genuinely alarming metrics get color. The other two are just information — render them in near-black like body text. This creates hierarchy through restraint.

---

## Risk Pills

```css
/* Pill base */
.pill {
  font-family: 'Figtree', sans-serif;
  font-size: 10px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 3px 8px;
  border-radius: 4px;
  border: 1px solid;
  display: inline-block;
}

.pill-high {
  background: var(--risk-high-bg);
  color: var(--risk-high);
  border-color: var(--risk-high-border);
}

.pill-medium {
  background: var(--risk-medium-bg);
  color: var(--risk-medium);
  border-color: var(--risk-medium-border);
}

.pill-low {
  background: var(--risk-low-bg);
  color: var(--risk-low);
  border-color: var(--risk-low-border);
}

/* Pattern pills — all the same neutral style, no per-pattern colors */
.pill-pattern {
  background: var(--surface);
  color: var(--text-secondary);
  border-color: var(--border);
}
```

Pattern pills (Round-tripping, Layering, Structuring, etc.) are all identical warm gray. They don't need color. The risk column already communicates urgency. Giving each pattern a different color was visual noise.

---

## Table Row States

```css
/* Default */
tr { background: transparent; }

/* Hover */
tr:hover td { background: var(--surface); }

/* Selected */
tr.selected td {
  background: #EFEDE8;
  /* left accent on the first cell only */
}
tr.selected td:first-child {
  border-left: 2px solid var(--text-primary);
  padding-left: 14px;   /* compensate for border width */
}
```

Selected row uses `--surface` (warm gray tint) with a near-black left border. No blue, no indigo. The warmth of the selection state matches the page — it feels like the row is resting forward, not highlighted with a spotlight.

---

## Score Bar

```css
.score-bar-track {
  width: 64px;
  height: 4px;
  background: var(--border);
  border-radius: 2px;
  overflow: hidden;
}

.score-bar-fill {
  height: 100%;
  border-radius: 2px;
  /* color by score threshold */
}

/* score > 0.6 */  background: #C2410C;
/* score > 0.3 */  background: #B45309;
/* score ≤ 0.3 */  background: #5C7A65;
```

---

## Drawer

```css
.drawer {
  background: var(--card-bg);
  border-radius: 12px;
  border-left: 3px solid var(--text-primary);   /* near-black, not indigo */
  box-shadow: var(--shadow-drawer);
  padding: 20px 24px;
}

/* Stat cells inside drawer */
.drawer-stat {
  background: var(--surface);
  border-radius: 8px;
  padding: 14px 16px;
}

.drawer-stat-label {
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--text-muted);
  margin-bottom: 4px;
  font-family: 'Figtree', sans-serif;
}

.drawer-stat-value {
  font-family: 'Geist Mono', monospace;
  font-size: 18px;
  font-weight: 500;
  color: var(--text-primary);
}

/* Fraud score cell specifically */
.drawer-stat-value.risk {
  color: var(--risk-high);
}
```

---

## SHAP Bars

```css
.shap-bar-track {
  height: 6px;
  background: var(--surface);
  border-radius: 3px;
  width: 100px;
  overflow: hidden;
}

.shap-bar-fill.fraud-push {
  background: #C2410C;   /* terracotta — contributes to fraud */
}

.shap-bar-fill.fraud-suppress {
  background: #5C7A65;   /* muted sage — suppresses fraud score */
}
```

---

## Topbar & Nav

```css
.topbar {
  background: var(--card-bg);
  border-bottom: 1px solid var(--border);
  /* single border here is acceptable — it separates a sticky element from scrolling content */
}

/* Nav links (replacing sidebar) */
.nav-link {
  font-family: 'Figtree', sans-serif;
  font-size: 13px;
  font-weight: 400;
  color: var(--text-secondary);
  padding: 4px 0;
  border-bottom: 2px solid transparent;
  transition: color 150ms, border-color 150ms;
}

.nav-link:hover {
  color: var(--text-primary);
}

.nav-link.active {
  color: var(--text-primary);
  font-weight: 500;
  border-bottom-color: var(--text-primary);
}

/* LIVE badge */
.badge-live {
  background: #F0FDF4;
  border: 1px solid #BBF7D0;
  color: #3D6B4F;
  font-family: 'Geist Mono', monospace;
  font-size: 10px;
  padding: 3px 8px;
  border-radius: 4px;
  letter-spacing: 0.5px;
}
```

---

## Chart Colors

**Score distribution (area chart):**
```
Line stroke:        #C2410C
Fill below line:    rgba(194, 65, 12, 0.06)
Threshold line:     #A8A29E  dashed
Axis text:          #A8A29E
Grid lines:         rgba(226, 223, 216, 0.6)
```

**Pattern breakdown (horizontal bars):**
```
All bars same color: #C2410C at varying opacity
  Structuring:        opacity 1.0
  Layering:           opacity 0.80
  Round-tripping:     opacity 0.62
  Dormant Activation: opacity 0.45
  Fan-out:            opacity 0.30
Count text:          var(--text-secondary)
Percentage text:     var(--text-muted)
```

Using opacity variants of the same color instead of five different colors creates a natural ranking and keeps the palette coherent.

---

## What to Tell Cursor Explicitly

At the top of your prompt, add this instruction block:

> Apply the Warm Stone color system throughout. Page background `#F5F4F0`, cards `#FDFCF9`, no card borders, only `box-shadow: 0 1px 3px rgba(28,25,23,0.06)`. Font is Figtree for all UI text, Geist Mono only for account IDs, scores, amounts, and timestamps. Risk colors use a single terracotta ramp — `#C2410C` high, `#92400E` medium, `#3D6B4F` low. Pattern pills are all neutral warm gray, no per-pattern colors. Selected table row uses `#EFEDE8` background with a `2px solid #1C1917` left border. No blue, no indigo, no purple anywhere in the interface. The only decorative color is terracotta and it appears only for risk signals.

---

That's everything Cursor needs to apply the system consistently across every component.