# Timeline: what the site needed, and when

A conference website is not designed once. What visitors need changes with the phases of the conference, and the site has to change with them. This page records when pages and menu items appeared on the ISMIR 2025 website, reconstructed from the project's version and deployment history, so that the next web chair can plan the year.

ISMIR 2025 milestones: paper deadline March 28, 2025; acceptance notifications June 6, 2025; early-bird registration deadline August 4, 2025; conference September 21 to 25, 2025 (satellite events September 20 and 26).

## Pages by phase

| Period | Pages that appeared |
|---|---|
| Oct to Nov 2024 | Home, organizing committee, call for papers, call for tutorials, call for late-breaking demos, venue, tutorials, and an accepted-papers page that stayed empty until July |
| Jan to Feb 2025 | Mentoring, author guidelines |
| Apr 2025 | Registration, satellite events (HCMIR, DLfM), sponsorship opportunities, call for music |
| Jun 2025 | Accommodation, financial support, satellite event (LLM4MA), code of conduct, call for volunteers |
| Jul 2025 | Visa and entry guide, program |
| Aug 2025 | Presenter guidelines, transportation, campus map, detailed schedule, keynotes, meet the sponsors |
| Sep 1 to 20, 2025 | Newcomer squad, RenCon, BARAJI concert, music program, K-Culture Night, special session, banquet and jam session, airport to/from Daejeon, local transportation, volunteers, about the logo |
| After the conference | Awards on the home page (October 1) |

Between September 1 and 20, 11 pages were added and five older ones were merged into others. The code nearly doubled in those three weeks: 47% of the final code was written then, and the public site was deployed 84 times.

## Menu by phase

Top-level desktop menu, left to right, after Home:

| Date | Menu |
|---|---|
| Jan 2025 | Calls, Diversity and Inclusion, Organizing Committee |
| Mar 2025 | Calls, Author and Presenter Information, Diversity and Inclusion, Satellite Events, Organizing Committee |
| Apr 2025 | Calls, Author and Presenter Information, Registration, Sponsors, Diversity and Inclusion, Satellite Events, Organizing Committee |
| Jun 2025 | Program, Author and Presenter Information, Calls, Attend, Sponsors, Diversity and Inclusion, Satellite Events, Organizing Committee |
| Sep 18, 2025 | Program, Virtual Platform, Author and Presenter Information, Calls, Attend, Sponsors, Diversity and Inclusion, Satellite Events, About |

Menus for the program and for attending existed in the code from November 2024 but were kept hidden (commented out) until there was content behind them. The attendance menu appeared on June 3, just before notifications, and absorbed registration. The program menu appeared on June 7 and moved to first place on June 12.

The menu did not change again after September 18 until December 2026. Until then it opened with the program and the virtual platform, where the recorded talks live, followed by the items of the earlier phases.

In December 2026 the menu was moved into a dated list (`src/data/menu.js`), with windows taken from the table above. Since then the menu after the conference is Home, Program, Virtual Platform, Satellite Events, Sponsors, Diversity and Inclusion, and About. The three groups that served only the earlier phases (author and presenter information, the calls, and the attendance guide) are listed under About as earlier pages. Run on those windows, `npm run check:menu` reports the menu wrapping at 1,366 pixels from the acceptance notifications and at 1,440 pixels in the conference week. The archived builds wrapped at 1,366 pixels from mid-June and at 1,440 pixels in the conference week, and also in March, when the organizing committee was still in the top level. The dated list keeps the committee under About throughout. Registration, which reached the menu on April 5, 2025 and became part of the attendance menu on June 3, gives the attendance group its start date.

## How much time it took

Days in each month with at least one code change or deployment (a lower bound: meetings and messages leave no trace):

| Oct | Nov | Dec | Jan | Feb | Mar | Apr | May | Jun | Jul | Aug | Sep |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 5 | 5 | 2 | 8 | 5 | 3 | 10 | 7 | 17 | 19 | 15 | 20 |

From October to May the work came in short bursts with gaps of three to five weeks. From June it took most days, and September included a run of 13 consecutive days before the conference.

## Recommendations

- **Decide the order of phases at the start, not their content.** Sketch what the menu should put first during the calls, registration, the program, and the conference, and what each phase will push down.
- **Leave room for what comes last.** Travel guides, social events, and the final program arrive in the last weeks whatever you ask for. Reserve their place in the menu early.
- **Watch the menu width.** With nine top-level items the ISMIR 2025 menu wrapped onto a second line on a 1,366-pixel laptop screen. Move items that have served their phase into dropdowns.
- **Plan your own year in two unequal parts:** about a day a week until notifications, most days after them.
- **Keep a preview step and a second reviewer,** above all in the final weeks.
- **Design the archive phase.** Before handing over, rearrange the menu once more: the program, the papers, and the awards, not the logistics of a week that has passed.
