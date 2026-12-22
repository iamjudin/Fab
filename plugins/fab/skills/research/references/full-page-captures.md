# Full-page website references

Use for collecting public website screenshots, competitor reference boards
and visual comparisons, including delivery to Figma. Follow the requested
scope. A local collection can end with verified files. A text comparison,
an audit of supplied images or a design task alone does not require capture.

## Inventory and recovery

- Inspect any supplied example first for structure and presentation. Treat
  example files and other pages as read-only unless explicitly targeted.
- For each competitor or reference, include the relevant category or hub
  pages and individual product or detail pages. Respect narrower requests.
  Distinguish direct comparisons from adjacent offers. A representative
  content-rich layout can illustrate a repeated template. Keep the requested
  source inventory and account for each page even when layouts repeat.
- Use the existing project notes or a small local table. Record site, page
  role, intended tab or state, clean URL, capture status, local file or
  ordered parts with dimensions, destination file, page and node IDs,
  rendered check and next action. Update after each successful step.
  Strip credentials, session tokens, tracking and authorization parameters.
  Retain safe parameters and fragments needed to reproduce the visible state.
- Resume by matching the URL **and state** to the actual verified files and
  existing nodes. Reuse valid work. Never publish private URLs, user data,
  account details or upload credentials.

## User-opened Safari tabs

When the user says pages are open, take over capture from those loaded tabs.
The user only needs to open missing or blocked pages and leave them open.
Match each tab to the inventory. Do the capture, download, inspection and
requested placement yourself. Do not ask the user to take screenshots or
repeat a completed step. If browser control or permissions are missing, name
that limitation and preserve the queue.

## Capture one page and check it before batching

1. Reuse already loaded Safari tabs in place. Check title, domain, state
   and visible content. Do not reload, close or reopen them. Capture only
   agreed public material. Avoid exposing personal data. For an unopened
   public page, a browser's native full-page capture is also suitable when
   available and consistent with the user's chosen method. Scroll through
   lazy sections, wait for content and return to the top before capture.
2. On a 403, timeout, placeholder, missing styles or empty sections, immediately
   report the specific failure and give the exact clean clickable URLs together.
   Ask the user to open them in Safari, wait for rendering and leave the tabs
   open. Continue with available pages. Do not loop on failed reloads.
3. In Safari use **Awesome Screenshot & Recorder** (the camera may be named
   **Capture or record your screen**). Choose **Capture Full Page**. Wait for
   scrolling to finish and **Done** to appear in **Annotate Image**. An empty
   editor is not completion. Choose **Done → Download** locally. Do not use
   Upload & Share, cloud sharing or an unnecessary sign-in.
4. Check the new PNG in Downloads by name, time, dimensions and thumbnail.
   Inspect the actual image from header through intermediate sections to
   footer, including late-loading content. Reject clipped, blank, duplicated
   or missing blocks. Keep originals separately. Verify before the next tab.
5. On a capture failure inspect the editor and Downloads first. If the
   extension is unavailable or misses sections, capture overlapping viewports
   at consistent zoom and width. Align on shared content, trim overlaps,
   retain a sticky header only once and check every seam. Join locally or
   place the trimmed slices in order without gaps inside a single Figma frame.
   Safari PDF is a last resort only if it preserves the screen layout.

## Deliver when Figma is requested

- Follow current Figma tool instructions. Verify the authorized file, target
  page ID and free space. If the destination is missing, keep preparing local
  files and resolve the target before writing. Start with one verified page,
  inspect its render and place subsequent captures progressively.
- Group by competitor, hubs first and details next. Use a consistent review
  width from the example or board. Preserve aspect ratio. Above each image,
  link the page title to its clean source and add a short UX review in the
  reader's language. Identify the main task, a visible aid and a concrete
  friction point or open question. Ground these in visible elements. Do not
  present inferred behavior or conversion as measured.
- For raster placement with upload_assets, use currentPageId, one file per
  target node, ordered nodeIds and FIT. Follow current limits. If creating
  frames fails, direct placement on the authorized page with currentPageId
  can return placedOnNodeId. Record it and arrange that node. After a timeout
  or partial write inspect the actual page, fills and existing IDs before
  retrying only missing work. Never create duplicates on a blind retry.
- Inspect a render **in Figma**. Check headings, sources and reviews against
  the correct captures, header and footer, joins, empty fills, overlap and
  readability. Inspect details when a thumbnail cannot resolve them. If a
  size limit interferes, scale a copy proportionally or split vertically and
  verify the parts. A successful upload alone does not pass this check.
- Distinguish website, extension, permission and Figma write failures. For a
  Figma failure keep the verified files and placement IDs. Do not ask the
  user to reopen websites. Report direct links to verified results, missing
  pages or checks and the precise step to resume.

## Acceptance and visible exceptions

Check every requested page, including every stitched result. One good
sample demonstrates the method only. Before claiming completion compare
the inventory with actual files and, when requested, rendered Figma nodes.

- **Source and links.** Match the displayed site, page title, product and
  selected state to the clean URL. Inspect the actual hyperlink destination in
  the delivered board. Test the public destination when possible in a separate
  context without touching a loaded Safari tab. Flag dead links, unexpected
  redirects, wrong tabs and links that lose the intended state. A blocked
  check is unverified. A screenshot cannot prove a link inside it works.
  Report visible broken links, missing images or failed embeds. Distinguish
  observed defects from untested on-page links. Test in-page interactions
  only within scope. Do not claim a whole-site link audit.
- **Image.** Compare against the loaded page from top to bottom. Check
  intermediate sections, lazy media, overlays, clipping, duplicated sticky
  elements and missing content. Inspect every join at readable zoom on
  both sides of the boundary. Flag jumps, repeated lines, gaps, offsets and
  uneven scaling. Check the delivered render too when Figma is in scope.
- **Warn immediately.** For any defect or unverified requirement, name the
  affected site and page, clean link if available, exact problem and location,
  completed work and next step. Say whether it is a source defect, capture
  defect, placement defect or access limitation. Repair what you can, retry
  only the affected part and recheck before marking resolved. Keep working
  on unaffected pages. Do not silently drop a page or substitute another.
- **Close explicitly.** Report verified versus requested page counts and
  direct result links. List each incomplete, defective or unverified page
  with its reason and saved progress, including pages never captured.
  Mark the overall result partial while any required check remains open.
  A faithful image of a broken source can be retained as evidence with a
  visible warning. Never describe that page as fully verified.
