---
name: FileSure
description: A company register for comparing similar names, identifiers and figures.
colors:
  accent: "#6437b7"
  tint: "#f5f3fc"
  paper: "white"
  ink: "#191a31"
  muted: "#606479"
  line: "#e6e5ee"
  table-head: "#f6f6fa"
  table-label: "#585c71"
  record: "#3c4055"
  company: "#1d2037"
  active: "#08734d"
  active-bg: "#e6f7ef"
  strike-off: "#ac3845"
  strike-off-bg: "#fff0f0"
  liquidation: "#905408"
  liquidation-bg: "#fff5df"
  amalgamated: "#375fa4"
  amalgamated-bg: "#ecf2ff"
  status: "#51586d"
  status-bg: "#eef0f6"
typography:
  display:
    fontFamily: "'Inter Variable', sans-serif"
    fontSize: "38px"
    fontWeight: 660
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "'Inter Variable', sans-serif"
    fontSize: "20px"
    fontWeight: 640
    letterSpacing: "-0.03em"
  title:
    fontFamily: "'Inter Variable', sans-serif"
    fontSize: "15px"
    fontWeight: 610
    letterSpacing: "-0.012em"
  body:
    fontFamily: "'Inter Variable', sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: "'Inter Variable', sans-serif"
    fontSize: "13px"
    fontWeight: 550
  status:
    fontFamily: "'Inter Variable', sans-serif"
    fontSize: "12px"
    fontWeight: 550
  identifier:
    fontFamily: "'SFMono-Regular', Consolas, monospace"
    fontSize: "13px"
    fontWeight: 400
rounded:
  key: "5px"
  button: "7px"
  filter: "8px"
  search: "11px"
  dialog: "14px"
  status: "20px"
spacing:
  compact: "6px"
  action: "8px"
  filters: "12px"
  cell: "14px"
  section: "20px"
  dialog: "30px"
components:
  button:
    rounded: "{rounded.button}"
    padding: "{spacing.action}"
  button-hover:
    textColor: "{colors.accent}"
    backgroundColor: "{colors.tint}"
  button-link:
    textColor: "{colors.accent}"
    rounded: "{rounded.button}"
    padding: "{spacing.action}"
  button-saved:
    rounded: "{rounded.button}"
    padding: "7px 12px"
  search:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.search}"
    padding: "0 19px"
    height: "62px"
  filter:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.filter}"
  table-heading:
    typography: "{typography.label}"
    backgroundColor: "{colors.table-head}"
    textColor: "{colors.table-label}"
    padding: "14px 12px"
  record:
    typography: "{typography.body}"
    textColor: "{colors.record}"
    padding: "14px 12px"
  status:
    typography: "{typography.status}"
    rounded: "{rounded.status}"
    backgroundColor: "{colors.status-bg}"
    textColor: "{colors.status}"
    padding: "4px 9px"
  status-active:
    backgroundColor: "{colors.active-bg}"
    textColor: "{colors.active}"
  status-strike-off:
    backgroundColor: "{colors.strike-off-bg}"
    textColor: "{colors.strike-off}"
  status-liquidation:
    backgroundColor: "{colors.liquidation-bg}"
    textColor: "{colors.liquidation}"
  status-amalgamated:
    backgroundColor: "{colors.amalgamated-bg}"
    textColor: "{colors.amalgamated}"
  pagination:
    textColor: "{colors.muted}"
  dialog:
    rounded: "{rounded.dialog}"
    padding: "{spacing.dialog}"
    textColor: "{colors.ink}"
---

# FileSure design system

## Overview

**Creative North Star: "The Company Register"**

FileSure gives readers a consistent place to check a company number when two names look alike. Each name leads a record, with its identifier close below. Fine rules and aligned figures let the eye move between records.

The folded violet F introduces the accent used on controls. A pale lavender band sets the search field apart from the white register.

**Key Characteristics:**
- Navy text on white paper
- Violet controls and lavender focus areas
- Monospaced identifiers and tabular figures

## Colors

Violet marks actions, focus and former names. Lavender fills the search area and highlights hovered or pressed buttons. Navy gives names priority over slate metadata. A cool gray header and fine gray lines separate columns and rows.

Green marks Active, red marks Strike Off, amber marks Under Liquidation and blue marks Amalgamated. Other statuses use slate.

**The Status Rule.** Pair every status color with its written label and a matching dot.

## Typography

Inter Variable carries the page title, count, company names and field labels. The title and count step down to 29px and 18px on phones. The search text goes from 17px to 16px. Use the body line height for cells and 1.6 for explanatory paragraphs.

**The Figures Rule.** Use tabular numerals across the register and a monospaced face for the CIN. Right-align paid-up capital.

## Layout

Center the content at 89% width up to 1160px. Give the company column 39% of the table. At 1100px and below, widen the content to 94%, narrow that column to 35% and tighten cell padding.

At 900px and below, use 90% width. Keep the name and CIN together above two columns of labeled details. Place the bookmark at the upper right. At 680px and below, move both filters above the count. At 420px and below, hide the selected filter’s leading icon. At 354px and below, stack filters when a selection is present and restore the icon.

## Elevation & Depth

Use flat fills and single-pixel rules. Hover lightly tints a row. A translucent violet backdrop separates the help dialog from the register. Copy feedback appears directly below the identifier. Neither surface needs a shadow.

## Shapes

Keep record edges straight. Round only the outer ends of the table header. Controls have modest curves, with more room at the corners of the wide search field and dialog. Status labels have fully rounded ends.

## Components

- **Search** uses a white field with a violet magnifier, caret and lavender border. The slash shortcut gives way to a clear button as the reader types. On phones the field is 54px tall and the shortcut is hidden.
- **Filters** use native selects with a leading icon and trailing chevron. Hover and selection deepen the border and turn the text violet.
- **Buttons** use compact icon and text pairs. Outline Saved and pagination controls. Pressed bookmarks fill with the accent. Disabled controls use 45% opacity.
- **Focus** surrounds the entire control with a 2px violet outline offset by 2px.
- **Records** put the copy action beside the selectable CIN. Show the former name below it when relevant.
- **Pagination** places the visible range on the left and Previous and Next on the right.

## Do's and Don'ts

- Do keep names and identifiers together at every width.
- Do retain visible keyboard focus on compound controls.
- Don't wrap individual records in cards.
- Don't use gradients or animate results as the query changes.
