# Content guide

How to make the changes a conference website needs during the year. Paths are relative to the repository root.

## Add a page

A new page is usually registered in five places. Missing one is the most common mistake.

1. **Section** — create `src/components/section/SectionMyPage.vue` with the content. Copy an existing page of the same kind (for a new call, start from `SectionCallForPaper.vue`) so the layout stays consistent.
2. **View** — create `src/views/MyPage.vue` with `SectionMenuCover` and your section (see [Architecture](ARCHITECTURE.md#how-a-page-is-put-together)).
3. **Route** — in `src/router/index.js`, import the view and add `{ path: '/my-page', name: 'my-page', component: MyPage }`. Keep the path prefix of its menu group (`/call-for-*`, `/program-*`, `/attend-*`, `/about-*`, `/satellite-*`, `/diversity-*`); the author-information and sponsor pages, and `/program` itself, are the exceptions.
4. **Banner** — in `src/components/section/SectionMenuCover.vue`, add an entry to `titleList` with the path (without the leading slash), title, and parent menu name. Without it the page has no title or breadcrumb. The `src` field is unused; all banners show the image imported at the top of that file.
5. **Menu** — in `src/data/menu.js`, add `{ label: "My Page", to: "my-page" }` to the `items` of the right group. `to` is the route's `name`, which is not always the path (for example `/attend-visa-entry-guide` has the name `attend-visa-guide`); use `href` instead for an external address. The desktop menu and the mobile drawer are both built from this list. A page can also exist without a menu item, as `/attend-transportation` does.

If you rename a route, search `src` for the old path. Links are written as literal strings, and the router has no catch-all route, so a stale link shows an empty page.

Then run `npm run serve`, open the page from the menu on a wide window and from the drawer on a narrow one, and check the banner.

## Change the menu

The top-level menu is one dated list in `src/data/menu.js`. Each group has one or more windows, and each window has a start, an end, and a rank:

```js
{
  key: "calls",
  lines: ["Calls"],                       // the label; two entries give a two-line button
  windows: [
    { start: "launch", end: "notification", rank: 1 },
    { start: "notification", end: "conferenceEnd", rank: 4 },
  ],
  items: [{ label: "Call For Papers", to: "call-for-papers" }, ...],
}
```

On any day the top-level menu shows Home, then the groups whose window covers that day, sorted by rank (rank 1 first; equal ranks keep the order of the list), then About. A group whose windows have passed is listed under About, under "Earlier pages", so its pages stay reachable. A group whose first window has not started is left out of the menu. Dates are inclusive and read in Korea Standard Time; change `TIME_ZONE` in `src/services/menu.js` for another host. A window without an end stays open. When two windows of a group cover the same day, the one that started later applies, so the first window above can end on the milestone at which the second starts.

Windows can name a milestone (`launch`, `notification`, `virtualPlatform`, `conferenceEnd`) instead of a date. The milestones are defined once at the top of `menu.js`, so when a deadline moves, one edit moves every window that depends on it.

To see the menu of another day, add `?menuDate=YYYY-MM-DD` to any address, for example `http://localhost:8080/?menuDate=2025-06-20`.

At each phase of the conference, put first what visitors need next (see [Timeline](TIMELINE.md)). Two rules worked well for ISMIR 2025:

- **Do not show empty items.** Start a group's window when the pages behind it are ready.
- **Demote rather than delete,** but watch the width. On a 1,366-pixel laptop screen the ISMIR 2025 menu wrapped onto a second line once it had nine top-level items. After `npm run build`, `npm run check:menu` opens the built site at 1,366 and 1,440 pixels on every day the menu changes and reports any day on which it wraps (it needs the `playwright` package and Google Chrome).

## Update dates

Important dates appear on the home page in `SectionHomeAboutDates.vue` and again on the relevant call pages. When a date changes, search the whole `src/` folder for it.

When a deadline passes, keep it and strike it through rather than deleting it; authors keep looking for past deadlines:

```html
<v-col cols="7" sm="4"><s>Full Paper Submission Due</s></v-col>
<v-col cols="5" sm="8"><s>Mar 28, 2025</s></v-col>
```

All deadlines are stated in Anywhere on Earth (AoE) time.

## Replace the accepted papers

1. Export the accepted papers from the submission system.
2. Convert them to the format in [Architecture](ARCHITECTURE.md#accepted-papers): one object per paper with `Paper ID`, `Paper Title`, and `Authors` as `Name(Affiliation);Name(Affiliation)`. Put names in display order (First Last). Use a script and check the result against the export by hand; author names and affiliations are the data most likely to be wrong and most visible when they are.
3. Save it as `public/AcceptedPapersWithAffiliationsFixed.json` (or change the import in `SectionAcceptedPapers.vue`).

Route author corrections through one person, usually the paper chair, and edit the JSON directly. ISMIR 2025 needed six corrections after the list was published.

## Replace the program

1. Lay the program out as a grid with one column per day, as in `hardcodedProgramData` in `SectionProgramPage.vue`.
2. Update `VENUE_LEGEND` in the same file.
3. In `src/services/icsService.js`, update `DATE_MAPPING` and `COLUMN_TO_DATE` (columns to dates), the location and map tables, and `SPECIAL_EVENT_TIMES` for events that do not follow the grid.
4. Download a few sessions and the full schedule from the program page and open them in a calendar app.

While the schedule is still changing daily it can be convenient to read it live from a spreadsheet. Freeze it into the code before the conference so that the site does not depend on an external service, and so that the calendar files are generated from one fixed copy.

## Add a sponsor

1. Add the logo image to `src/assets/logo/` (and a WebP copy in `src/assets/logo/fhd/` if you follow the existing pattern).
2. Add an object to `src/data/sponsors.js` with `id`, `tiers`, `name`, `tagline`, `logo` (the image base name), `website`, and `description` (an array of paragraphs).
3. The home page lists sponsors separately, in the sponsors part of `SectionHomeAboutDates.vue`, and shows host and supporter logos from `src/assets/sponserLogos/` (the folder name is misspelled in the code). Update it as well.
4. Check `/meet-the-sponsors` and the home page.

## Link a document

Put the file in `public/` and link to it with an absolute path, for example `href="/ISMIR 2025 Program.pdf"`. Files in `public/` are copied to the site root unchanged.

## Images

Many images exist in two versions, the original and a resized WebP copy in an `fhd/` subfolder. About a third of the image references use the `fhd/` copy; committee, volunteer, and transportation photos and the home-page logos use the originals, and `SponsorCard.vue` falls back to the original when no WebP copy exists. Decide the image sizes and format at the start of the year, and keep large originals outside the repository.
