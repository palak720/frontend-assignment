# All work: redesigned

Live: [PASTE YOUR PART 1 LIVE LINK HERE]

The "All work" screen of a production studio's work tracker: 50 jobs across 5 clients. The old screen gave every job the same weight, so late and blocked work was lost in the list. This version answers the morning questions first.

## 3 questions at 10 am
1. What is late, and who owns it?
2. What is blocked or waiting on the client?
3. What is due today or in the next 2 days?

## How the screen answers them
- Tabs with counts at the top: **Late**, **Blocked**, **Client review**, **Due soon**, **Other open**, **Done**. Each answer is one glance (the count) or one click (the list).
- Late is open by default, oldest first. Each row shows the title, the owner's full name and "N days late".
- Blocked and urgent jobs are flagged right in the row.

## What I removed, grouped and moved, and why
**Removed**
- The 9-column table. On a phone it cannot fit, and on a laptop most columns are not needed to decide what to do first.
- Done jobs from the main view. They are not work any more, so they sit in their own "Done" tab instead of between live jobs.

**Grouped**
- Jobs are grouped by what the person has to do about them (late, blocked, waiting on client, due soon, everything else) instead of by client. The client is still a filter.

**Moved**
- ID, client, brand, type, status and priority moved behind a click on each row. Nothing was dropped; it is one click away.
- Late work moved to the front. Everything else follows in order of due date.

**Why:** the person opening this screen is deciding what to chase first. Grouping by urgency answers that; the old order (by ID) answered nothing.

## What the page does
- Filters by client, owner and title search. They work on the real data in `data/`, and the counts update with them.
- Works on a laptop and a phone (the sidebar is hidden on small screens).
- Light and dark themes follow the device setting.
- Three states: normal, empty (`?state=empty`) and 5x data (`?state=overload`). With a lot of data, each list shows 20 rows and a "Show more" button.

## Data
Uses `data/work-items.json` and `data/people-and-clients.json` as they are. No fields were added. `today` from the data file is used as the current date, not the real date.

## Run it
```bash
npx serve .
```
Then open the address it prints.

## How I used AI
I used Claude (an AI assistant) to plan the screen, to help write the JavaScript and CSS step by step, and to debug errors. I ran the page, checked it against the data and on my phone, wrote the commits, and chose the 3 questions. [EDIT THIS TO MATCH WHAT YOU REALLY DID]
