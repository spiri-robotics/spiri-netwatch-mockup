# Spiri NetWatch mockup

[Live demo](https://spiri-robotics.github.io/spiri-netwatch-mockup/) · [Pages workflow](.github/workflows/pages.yml) publishes each push to `main`.

A static mockup of a live view of who is using a site's apps, and from where.

The mockup uses the `preview.spiri.ca` domain and service naming from `cloud_deploy`. All requests are simulated locally.

- **Simultaneous users:** choose 10, 50 (default), 150, or 1,500 signed-in people. Each starts with one to three device sessions.
  **Custom load** accepts 1–5,000 users, a 0.1–3× multiplier for signed-in app activity and background sync,
  and an average session length of 0.5–24 hours. Applying settings regenerates five minutes of simulated history.
  User presets preserve the other settings. Restore defaults returns to 50 users, 1× activity and two hours.
  The browser simulates all traffic locally, so large runs can slow down rendering.
- **Left:** a globe of where sessions come from. geoip resolves only as far as a city, so each city is one point.
  Zoom toward a city to see signed-in people grouped by network provider. Nearby cities stay compact when their
  circles would overlap. Hover a provider circle or dot for its full network name. A person using two providers
  appears in both circles and counts once in the city total. Positions within a city have no geographic meaning.
  Click the city title to filter by city.
- **Right:** a tree that scrolls, read like code with line numbers: container › hostname › the URL's own path, one
  segment per row. A gutter on the left holds each row's request count for the last five minutes, and strands
  arrive at its edge. ▸ or a double-click opens a row into what was asked for under it; a single click selects it. The tree applies no rules about what a path
  means, so `remote.php/dav/files/` simply opens into one row per folder that was asked for. Rows keep the place
  they first got (new ones join the end of their parent) and stay, quiet, once their traffic stops. Each row's bar
  is its share of its parent: signed in, then let in without signing in, then turned away (dotted). The gateway is
  not drawn; `auth.preview.spiri.ca` is a host like any other, and names nothing serves gather under "no such host".
- **Middle:** one dot per signed-in person, placed left to right by requests a minute (log scale), with a streak back
  to where it sat over the last few minutes. A dot's size is how fast it is downloading right now (log scale; up to
  about 30 kB/s is the smallest dot), so someone pulling a large file is a big dot, and the strand carrying the
  download thickens with it. Someone who has asked for nothing for a minute fades off the board over that minute;
  they are still signed in, and the readouts still count them.
- **Zooming:** zooming the globe filters the middle panel to visible locations. Zooming the middle panel filters
  the globe to visible people and networks. The two views narrow each other and the tree, log and totals follow
  their intersection. The activity scale and dot positions use the full layout so the view stays stable.
  Pan or zoom back out to bring points back. The Whole globe button and a double-click on empty space in
  the middle panel reset their respective views.
- **Sessions:** click a person and their dot splits into one node per session, named `person.sessionid` (for example
  `grace.b.5231`) and labelled with what the gateway actually knows about the client: the User-Agent it sent
  ("Chrome 131 · Windows"), or, for an app or sync client, the name of its device token ("token “tablet”", the name
  its owner gave it at enrolment). Nothing claims "phone" or "laptop": the gateway can't know that. Each session node
  sits by its own activity and carries only its own strands. Click a session node for its details (sign-in time and
  method, the full User-Agent, address, network, rates, what it took the most of, its latest requests) and
  **Filter to this session**. Take the person off the filters to join their sessions again.
- **Strand widths** all come from one measure: what each session sent down each row of the tree (requests a minute
  and bytes a second, counted for every row on the request's path). So what goes into a dot matches what comes out,
  and a download's strand is as thick as the download under the row it ends at, down to the file. Requests from anyone not signed in get a hollow dot per network owner
  (or /24 block, or city). There are no rules and no flags: busy people and changes in traffic stand out by position.
- **Between them:** strands run from where people are, through their dot, to the deepest row shown for what they
  asked: the host while it is closed, its paths once it is open. A row scrolled out of view takes its strands to
  the top or bottom edge, faintly. A session always
  belongs to a signed-in person. Anything else is a request: the gateway lets it reach the sign-in page and turns
  everything else away at the door (grey, dotted).
- **Filters:** everything clickable adds itself to one filter bar above the stage: a person's dot or name in the
  log, a network's dot, a place on the globe, a tree row at any depth, or a name typed in. Clicking works like a file manager: a
  click makes it the one filter, Ctrl-click (⌘ on a Mac) adds or takes off one more, Shift-click selects the run
  of tree rows or log names from the last one clicked, and Ctrl+Shift-click adds that run. Clicking it again, or its chip's ✕, takes it off. Filters answer three questions, who (people and networks), from where (places) and what
  was asked (paths): inside a question they widen, across questions they narrow. Matches are either highlighted,
  with their dots ringed and named, or the only things drawn. The tree, strands, log and readouts all follow the
  same list. Container rows can't be collapsed, so every host stays in view. While a filter is set, whatever it
  doesn't match steps back, alerts, highlights and notices included: they keep their colour, faintly, but lose
  their rings, names and place on top. Double-click empty space to clear the filter.

- **Zooming:** scroll over the globe or the middle (the swarm) to zoom either one around the cursor; drag to move,
  and double-click empty space in the middle to see all of it again. A city or a dot that the zoom has pushed out
  of view waits on the edge of its view, in the direction it lies: a dashed ring for a city, a faint dot for a
  person or network. It can still be clicked, and its strands still run.

- **Bandwidth:** every request has a download size (a file is the same size every time; sync clients mostly get
  "not modified"). Sizes show in the log's Size column, in each tree row (downloaded under it in the last five
  minutes), in a dot's tooltip (rate now, rate lately, biggest file in the last minute) and in the "Downloading,
  MB/s" readout.

## Rules, alerts and actions

Three tabs sit above the stage: Filters, Alerts and Rules.

- **Rules** are kept in the browser. Each is a regular expression matched against every request as the gateway
  sees it, `host/path?query`, before anything is masked. A rule can match anyone's requests, only signed-in
  people's, or only those not signed in. What it does:
  - **Alert:** paints whoever asked yellow and lists them in the Alerts tab.
  - **Highlight:** paints them yellow.
  - **Notice:** paints them green, ringed, named and drawn on top like a highlight, for things worth seeing that are
    not trouble.
  - **Hide:** leaves them out of everything.

  Only the legs the matching request took are painted (the place it came from and the rows it asked for), not
  everything that person does. Each rule says how long a match is held: until dismissed, 1/5/15/60 minutes after
  the last match, or while the session lasts. A held alert or highlight keeps its dot on the board after the
  session ends. A fresh browser starts with two rules: an alert on any host's `robots.txt` (held 1 minute) and a
  notice on fresh sign-ins (`auth.preview.spiri.ca/login` by a signed-in session, held 1 minute). A default added later
  arrives once in a browser that already has rules, and deleting it is remembered.
- **Dismissing:** Dismiss or Dismiss all in the Alerts tab, "Dismiss the alert" or "Clear the highlight" on a
  dot's right-click menu, or Clear on a rule (the only way to release hidden ones). A dismissal covers every
  request already made; a later match is caught again. Open alerts, held highlights and notices, and dismissals are kept in the
  browser too, so a reload (even Ctrl+Shift+R) keeps them until they are dismissed or time out.
- **Right-click a tree row** to filter by it, make a rule from it (highlight, notice, alert or hide whoever asks
  for it), list one of its query parameters as a tree level, or take an emergency action.
- **Query strings:** a listed parameter's values become one more tree level. A value whose name says it is a secret
  (`token`, `access_token`, ...) is never shown, only a short fingerprint, so the same secret reads the same
  everywhere; a long random-looking value is shown as its length and fingerprint.

### Actions a netwatch agent is meant to take

These are what a guard (or an automated netwatch agent) should be able to do to the site, not only to the view.
This page is not a proxy, so it simulates each one.

- **Block access to a resource** (emergency). From a host or path's right-click menu, or the Rules tab. The
  gateway answers anything under it with a full-page **Access blocked** (HTTP 403) that names the resource, says
  the person's account is fine, gives a reference, and offers **Request access** with an optional reason. A
  request lands in the guards' Alerts tab with **Allow <person>** (that one person is let through from then on)
  and **Keep blocked**. A block is stored like a rule, as a regular expression over `host/path?query`, with its
  list of people let through. In the mockup, blocked requests show as refused ("⛔ blocked by netwatch" in the log,
  the turned-away part of a row's bar), "Preview the blocked page" shows what the person sees, and some blocked
  people send access requests on their own. In a real site the gateway would enforce the block and serve the page.

Sessions and traffic are simulated in the page. The "Vulnerability scanner" flip (or `#scan` in the URL) adds one address in an
Amsterdam datacenter. It bursts at about 18 requests a second for 40 s, pauses 25 s, and repeats. It guesses
hostnames, many of which nothing serves, and asks each one for the usual paths (`/.env`, `/.git/config`,
`/wp-login.php`, ...). Almost all of it is refused, and throttling increases as the burst goes on. Nothing in the
view labels it a scanner: it shows up as one place fanning out to every container, and as the "no such host"
row at the bottom of the tree.

**Send a crawler** sends one crawler on demand from a random network: over a few seconds it reads `robots.txt` on
one to three real hosts and one guessed name, then looks at a page or two. Nothing else asks for `robots.txt`, so
the default alert only fires when you send one.

## Run it

Open `index.html` in a browser, straight from disk; no server is needed. Serving the folder works too
(`python3 -m http.server 18923 --bind 127.0.0.1`). Nothing loads from the network.

Both work because every script is a plain `<script>`: browsers refuse ES modules and `fetch` from `file://`. So
OpenBridge loads from a classic-script copy of its bundle (`vendor/openbridge/make-classic.py` makes it), and the
land dots are a script (`land-dots.js`), not JSON.

A URL hash sets the starting state, for example `#users-1500`, `#users-80&rate=1.5&hours=4`, or `#users-50&follow=alice,gina&only` (two people as filters, shown alone).
`window.netwatch` exposes `locate(city)`, `cluster(city)`, `picked()`, `dots()`, `rows()`, `ends(key)`,
`legs(key)`, `blocks()`, `requests()` and `state()` so scripted browser tests can find things on the canvas and in
the tree.

Rules, blocks, query listings, open alerts and dismissals are kept in the browser's `localStorage` under
`netwatch.*`, stamped with a version: state saved by an older, incompatible page is dropped on load. To start a demo
clean, use **Reset to defaults** in the Rules tab, or open the page with `#reset` in the URL (for example
`index.html#users-150&reset`).

## Third-party code

- OpenBridge web components, pinned to 2.0.0-next.155, the last Apache-2.0 release. Every later version is
  AGPL-3.0; see `vendor/openbridge/NOTICE.txt`.
- d3 7.9.0 (ISC), in `vendor/d3/`, for line bundling, the swarm's forces and the tree's rows.
- Land dots precomputed from Natural Earth 110m land (public domain), via world-atlas 2.0.2.
