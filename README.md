# Spiri NetWatch mockup

[Live demo](https://spiri-robotics.github.io/spiri-netwatch-mockup/) · [Pages workflow](.github/workflows/pages.yml) publishes each push to `main`.

A static mockup of a live view of who is using a site's apps, and from where.

The simulated site uses the `preview.spiri.ca` domain. Its applications include Nextcloud, Collabora,
OpenProject, Wiki.js, Forgejo, Matrix and Grafana. All requests are simulated locally.

- **Theme** in the upper right switches between Bright, Daylight, Dusk, and Night. System follows your device, using Daylight for light mode and Dusk for dark mode. The browser remembers your choice.
  Charts share the same OpenBridge palette entries across canvas, SVG and CSS. Night uses the
  blue Cividis endpoint for authenticated traffic and the green Mako endpoint for notices.
  These are NetWatch chart choices. The component palette is unchanged. Notices also have a
  ring around their session dot. Dashed arcs connect matching session pairs.
- **Simultaneous users:** choose 10, 50 (default), 150, or 1,500 signed-in people. Each starts with one to three device sessions.
  **Custom load** accepts 1–5,000 users, a 0.1–3× multiplier for signed-in app activity and background sync,
  and an average session length of 0.5–24 hours. Applying settings regenerates five minutes of simulated history.
  Use **New seed** then **Apply** for a different scenario. Applying the same seed and settings repeats the
  initial users, devices and traffic relative to the current time. Running time and manual actions can change later activity.
  User presets preserve the other settings. Restore defaults returns to 50 users, 1× activity, two hours and seed 42.
  The browser simulates all traffic locally, so large runs can slow down rendering.
- **Left:** a globe of where sessions come from. geoip resolves only as far as a city, so each city is one point.
  The globe is translucent. Far-side continents and sessions appear dimmer and fade as you zoom in.
  Choose **Simulation → Far side of the globe → Hidden** to see only the near side.
  Zoom toward a city to see signed-in people grouped by network provider. Nearby cities stay compact when their
  circles would overlap. Hover a provider circle or dot for its full network name. A person using two providers
  appears in both circles and counts once in the city total. Positions within a city have no geographic meaning.
  Click the city title to filter by city.
- **Right:** a tree that scrolls, read like code with line numbers: container › hostname › the URL's own path, one
  segment per row. A gutter on the left holds each row's request count for the last five minutes, and strands
  arrive at its edge. ▸ or a double-click opens a row into what was asked for under it; a single click selects it. The tree applies no rules about what a path
  means, so `remote.php/dav/files/` simply opens into one row per folder that was asked for. Rows keep the place
  they first got (new ones join the end of their parent) and stay, quiet, once their traffic stops. Each row's bar
  shows its share of its parent in three segments, Authenticated, Anonymous — allowed, and Denied (dotted). The gateway is
  not drawn; `auth.preview.spiri.ca` is a host like any other, and names nothing serves gather under "no such host".
- **Middle:** one dot per signed-in person, placed left to right by requests a minute (log scale), with a streak back
  to where it sat over the last few minutes. A dot's size is how fast it is downloading right now (log scale; up to
  about 30 kB/s is the smallest dot), so someone pulling a large file is a big dot, and the strand carrying the
  download thickens with it. Someone who has asked for nothing for a minute fades off the board over that minute;
  they are still signed in, and the readouts still count them.
- **Zooming:** zooming the globe filters the middle panel to visible locations. Zooming the middle panel filters
  the globe to visible people and networks. The two views narrow each other and the tree, log and totals follow
  their intersection. The activity scale and dot positions use the full layout so the view stays stable.
  Scroll to zoom or drag to pan. Each panel has its own zoom controls. Click the percentage
  to reset that panel or double-click empty space in the session panel to reset its zoom.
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
- **Request categories** count each request once. **Authenticated** covers allowed requests from signed-in users.
  **Anonymous — allowed** includes public requests such as the sign-in page and `robots.txt`.
  **Denied** includes failed sign-ins, expired tokens, and NetWatch blocks, even for signed-in people.
  The three per-minute counts add up to the request total. A person can have both allowed and denied requests.
- **Filters:** everything clickable adds itself to one filter bar above the stage: a person's dot or name in the
  log, a network's dot, a place on the globe, a tree row at any depth, or a name typed in. Clicking works like a file manager: a
  click makes it the one filter, Ctrl-click (⌘ on a Mac) adds or takes off one more, Shift-click selects the run
  of tree rows or log names from the last one clicked, and Ctrl+Shift-click adds that run. Clicking it again, or its chip's ✕, takes it off. Filters answer three questions, who (people and networks), from where (places) and what
  was asked (paths): inside a question they widen, across questions they narrow. Matches are either highlighted,
  with their dots ringed and named, or the only things drawn. The tree, strands, log and readouts all follow the
  same list. Container rows can't be collapsed, so every host stays in view. While a filter is set, whatever it
  doesn't match steps back, alerts, highlights and notices included: they keep their colour, faintly, but lose
  their rings, names and place on top. Double-click empty space to clear the filter.

- **Bandwidth:** every request has a download size (a file is the same size every time; sync clients mostly get
  "not modified"). Sizes show in the log's Size column, in each tree row (downloaded under it in the last five
  minutes), in a dot's tooltip (rate now, rate lately, biggest file in the last minute) and in the "Downloading,
  MB/s" readout.

## Overview timeline

Each run starts with simulated history including a team file sync, expired sync clients and, when big
downloads are enabled, an archive download. Hover over a spike to see its name. These examples appear
in the request log and age out as the simulation runs.

The timeline follows the graph filters and zoom, even when the graphs show other traffic for context.
Filtering by person, session, location, network, host, path or outcome pauses playback and keeps the
playhead and selected range in place. Clearing a filter restores the broader view at the same time.

The chart shows requests per second by outcome or download
rate. One-minute and five-minute windows show one bar per second. Longer windows show estimated
averages and display the duration of each bar. Scroll over it to zoom around the pointer, use **−** and **+** to zoom around the playhead, or
choose a duration from one minute to one year. **Latest** returns to the running five-minute view.

- **Click** to position the playhead. The globe, session graph, host tree and readouts cover two minutes
  around that point. Near the boundaries the window shifts to stay inside the available history.
  The shaded band marks the part of that two-minute view visible on the ruler.
  Drag the ruler or handle to scrub or use the arrow keys and **−1 s** / **+1 s** buttons to step by one second. The background simulation keeps running.
- **Events** uses the Rules palette at every zoom level. Red diamonds indicate alarms, yellow diamonds indicate alerts, orange diamonds indicate warnings,
  green diamonds indicate notices and blue circles indicate access requests. Groups retain all their event colors.
  Notices stay informational and do not raise the bell count. Denied traffic uses neutral stripes in the chart.
  Nearby markers group together. Select a marker to see the issue times and jump to an individual alert.
  This track stays global when you filter traffic. Repeat matches, acknowledgements, expiry and dismissal
  leave the original marker in place. A new alert after dismissal gets its own marker.
  The browser keeps up to one year of issue records locally. Reset to defaults clears them.
  Seeded history, playback and rule edits never create retroactive alerts.
- **Drag across the bars** to select a reporting range. Its totals and request preview stay fixed
  while you scrub. Shift plus the arrow keys also selects a range. **View requests** opens the range
  in Connection log. **Clear range** leaves the playhead in place.
- **Play** or Space plays from the playhead to the end of the range or chart. If the playhead is
  outside the range, playback starts at the range’s beginning. Choose 1×, 10×, 100× or 1,000×.
  Sessions keep their positions as the window advances. Rings and connections pulse when the
  playhead reaches a request. **Pause** holds the current view. **Latest** or Escape returns to the running five-minute view.

Windows extending beyond the retained five minutes use generated demo history for the entire chart.
When zoomed in to five minutes or less, bars and playback use the same generated requests. At wider scales,
**View samples** shows illustrative requests. A short in-memory sample from the start of the run and repeatable time-based variation generate
the history. Filtering and scrubbing reuse the same underlying activity without saving a historical log.
These examples do not feed into rules or live counts.

## Rules, alerts and actions

The left sidebar opens Overview, Sessions, Alerts, Rules, Connection log, Action history and Simulation.
Open **Site actions** beside Alerts to review current access. Select an action to compare
**Now** and **After**. Highlighted rows show what changes. **Log everyone out everywhere**
includes sessions outside the current view.
Slide right or hold Space or Enter on the slider for two seconds to confirm. Action history
records the result. Use **Simulation → Sign someone in** to simulate a fresh login.

The same dialog can disable new sign-ins or enable maintenance mode.
**Restrict inbound access** ends remote sessions and keeps office access available.
**Restrict outbound access** limits site-initiated internet requests while allowing replies.
**Isolate site** blocks both directions and site-to-site traffic, preserving central NetWatch
monitoring and management. Lifting isolation restores the previous inbound and outbound
settings. The access preview models upstream services and site-to-site connections.
The traffic generator simulates client requests only.

**Take site offline** disconnects all inbound and outbound internet traffic, including
central NetWatch. Local services, processing, LAN and Wi-Fi remain available. An agent
can lift isolation from the local network without rebooting the servers.
**Power off site** simulates shutting down every server, ending local and remote access
and stopping local processing. Taking the site offline and powering it off each require
two separate slides. Canceling or switching actions resets both steps. The offline screen
replaces the dashboard until you refresh the browser to restart the simulation.
All site controls are local to the current simulation run.

Use the top-left menu or Collapse sidebar to switch between labels and an icon rail.
Drag either vertical divider in Overview to resize the adjacent columns. The browser remembers the proportions.
You can also focus a divider and use the arrow keys (hold Shift for larger steps), Home or End.
Double-click either divider or press Enter on it to reset all three columns.
Overview opens by default and contains the graphs and filters. Simulation holds the load presets,
custom settings, display options and traffic controls. Switching views keeps the simulation running.

Under **Simulation → Virus signature**, choose **Simulate upload** or **Simulate download**.
Each click issues a separate red alarm with the user, IP address, direction, filename and simulated signature.
The map highlight lasts one minute. **ACK** silences the notification and keeps the alarm in **Alerts**
through simulation restarts and reloads. Only **Rules → Reset to defaults** clears these alarms along
with the rest of the saved demo settings. You can edit the alarm message. The rule stays enabled.
The demo generates metadata only. It never transfers or scans files and needs no storage integration.

Sessions groups signed-in clients by user. Expand a user to see their matching sessions or use **User actions**
to manage the whole account. Search by person, session, address, city or network. Pages contain up to 25 users.
Click column headers to sort all matching users by name, session count, download rate, new connections
per second or latest sign-in. Click again to reverse the order. Rates average the last two minutes and update
every second. Each sparkline plots the same rolling average at 10-second intervals over two minutes,
scaled to its own peak. The dot at the right marks the displayed rate. The simulator reuses
a connection to each app within a session until it has been idle for 10 seconds.

Use **Timeline** beside a person or device to inspect just their traffic. With **Match graph filters**
checked, Sessions follows the two-minute playhead window during replay. The historical list is read-only.
Clear the checkbox to see current sessions outside this view. Connection log follows the selected range,
or the two-minute window if no range is selected. Action history records simulated actions for the current run.

- Under **Rules**, enable **Geographically distinct sign-ins** to highlight
  overlapping sessions for the same user more than 1,500 km apart. Adjust the distance in kilometres.
  The rule is off by default. Compare all open sessions or require activity from both devices within
  a chosen number of minutes. Click the matching user count to open Sessions with the matching devices,
  clearing the session search and turning off **Match graph filters**.
  In **Sessions**, select **Matching sessions only** to review the matches. Clear **Match graph filters**
  to include sessions outside the viewport. Locations are approximate and may reflect VPN use.
- **Request and session rules** use editable EPL statements saved in this browser.
  Change **Action** and **Duration** directly in the table or open **Edit EPL** to edit the condition. Available actions include the following.
  - **Alert:** paints whoever asked yellow and lists them in the Alerts tab.
  - **Warning** paints the source orange and adds a warning to Alerts.
  - **Highlight:** paints them yellow.
  - **Notice:** paints them green, ringed, named and drawn on top like a highlight, for things worth seeing that are
    not trouble.
  - **Hide:** leaves them out of everything.

  Request rules paint the location and rows of the matching request. A hold lasts until dismissal,
  for 1, 5, 15 or 60 minutes after the last match, or for the session.
  Session pair rules act once per user when their devices first match. Choose **while matching**
  to end the action when the condition clears. A fixed duration runs from the first match.
  After expiry or dismissal, the rule waits for the condition to clear and recur.
  The **Matches** column shows current matching users for session pairs and events this run
  for requests. **Active** counts held results, including those restored after a reload.
  **Pending** counts timers awaiting a follow-up.
  A rule alert highlights its source for up to one minute from issuance,
  even if the rule stays active longer. The three default request rules last one minute after the latest match. Requests for
  `robots.txt` raise yellow alerts, successful sign-ins create green notices, and failed logins raise
  orange warnings only after three minutes without a successful login for that account. The simulation periodically renews a device session and shows a failed sign-in
  every 25–55 seconds after the first failure. Opening the sign-in page alone triggers neither rule.
  A default added later
  arrives once in a browser that already has rules, and deleting it is remembered.
- The top-bar bell opens the SpiriGCS-style **Unacked** and **Active** lists from any view. It counts
  unacknowledged rule alerts and access requests. The menu prioritizes unacknowledged entries
  and shows up to 30. The **Alerts** view contains the full list.
- Click a rule alert in either place to pause Overview at its issue time. Existing traffic filters stay
  in place. Older events keep their recorded timestamp even when the surrounding traffic is generated.
  **Filter** separately selects the source of an active alert. Access requests open in Alerts for review.
- **ACK** marks a rule alert as seen. An unacknowledged alert stays in the bell and list after the
  highlight ends, the rule clears or the browser reloads. Acknowledging an ended alert removes it
  from the list. Its timeline marker remains. Active alerts stay listed until the rule clears or
  you dismiss them. **ACK all rule alerts** leaves access requests alone.
- **Dismiss** clears an acknowledged active rule alert. Clearing a match from Rules or the map
  leaves outstanding acknowledgments in place. A later match can issue a new alert.
- **Right-click a tree row** to filter by it, make a rule from it (highlight, notice, alert or hide whoever asks
  for it), list one of its query parameters as a tree level, or take an emergency action.
- **Query strings:** a listed parameter's values become one more tree level. A value whose name says it is a secret
  (`token`, `access_token`, ...) is never shown, only a short fingerprint, so the same secret reads the same
  everywhere; a long random-looking value is shown as its length and fingerprint.

### Actions a netwatch agent is meant to take

These are what a guard (or an automated netwatch agent) should be able to do to the site, not only to the view.
This page is not a proxy, so it simulates each one.

- **Actions** in a Sessions row lets you require MFA, restrict a session to one app, throttle requests,
  flag a session for investigation, simulate a notification, revoke device authorization or suspend
  the entire account. Reopen Actions to lift restrictions or simulate successful verification.
  Suspended accounts can also be restored from Action history. Notifications stay in the simulation.
- **End session** in session details signs out just that client. **Sign out everywhere** ends every session
  for the person, including idle devices and sessions outside the current filters. Both ask for confirmation.
  You can also right-click a person or session in the middle panel. Ended sessions stop generating requests,
  and existing requests stay in the normal five-minute history. **Simulate fresh sign-in** starts one new
  session on the selected client with a new ID. These changes last until you restart the simulation or reload.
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

## Alert messages

In **Rules → Edit EPL**, choose Alert, Warning or Notice. Use **Insert field**
to build the message, then **Preview** to check it against simulated activity.
Leave the message blank to use the user or network label.

- Failed login example — `Login failed for {{username}} from {{ip}} in {{city}} at {{time}}`
- Session pair example — `{{username}} signed in from {{cityA}} and {{cityB}}, {{distanceKm}} km apart`

The message uses fields from the triggering event. For a delayed login warning,
`{{username}}` is the attempted account and `{{time}}` is the local time of the
first failure. The alert timestamp records when the warning was issued.
The URL field uses the connection log's masking. Messages are plain text.
Editing a rule leaves previously issued messages unchanged.

## EPL demo

Open **Rules → Add rule** or choose **Edit EPL** beside a rule. Request and session
rules share one list. Choose **Load example** or type the statement directly.
The editor detects the event type from the statement and updates the available
fields and preview. Session pairs default to highlighting devices while they match. Click a rule's matching user count to filter Sessions to that rule. This offline
JavaScript interpreter implements a small subset of Esper EPL. The demo needs no JVM.
**Preview last 5 min** runs a fresh copy against recent simulated requests, including
seeded traffic. Preview never changes live timers or issues alerts. **Preview open sessions**
tests the current session pairs. Saving a changed condition starts its timers from scratch.

```sql
select * from RequestEvent
where outcome = 'user' and bytesDownloaded > 1000000
```

Use the fields shown in the editor. Compare numbers or single-quoted strings with
`=`, `!=`, `<`, `<=`, `>`, `>=` and combine comparisons with `and`. The `regexp` operator
uses full-string JavaScript regular expressions. The `url` field includes the unmasked
host, path and query. The `resourcePath` field excludes the host and query.

```sql
select * from SessionPairEvent
where distanceKm > 1500 and idleMinutes <= 5
```

Each pair belongs to one user. The less recently active device determines `idleMinutes`.

```sql
select f.* from pattern [
  every f=RequestEvent(eventType = 'login_failed') ->
  (timer:interval(3 minutes) and not
    RequestEvent(eventType = 'login_succeeded' and username = f.username))
]
```

This is the supported pattern form. Correlate by `username`, `ip` or `network` and use
whole seconds, minutes or hours up to 24 hours. The demo coalesces repeated failures
for the same key into one timer starting at the first failure. A matching success at
the deadline still cancels it. Restarting or reloading clears timers. Other EPL
features such as joins, windows and aggregations are outside the demo.

Run `node --test tests/rules.cjs` to check filters and timing. With Playwright
and Chromium installed, `node tests/themes.cjs` checks chart and navigation
colors across the four OpenBridge themes. Use `node tests/signatures.cjs` to check transfer alarms,
acknowledgment and map expiry. Run `node tests/site-actions.cjs` to check site controls,
two-step offline confirmation and recovery. Set `CHROMIUM_PATH` to use a local
Chromium executable. The demo itself has no Playwright dependency.

## Run it

Open `index.html` in a browser, straight from disk; no server is needed. Serving the folder works too
(`python3 -m http.server 18923 --bind 127.0.0.1`). Nothing loads from the network.

Both work because every script is a plain `<script>`: browsers refuse ES modules and `fetch` from `file://`. So
OpenBridge loads from a classic-script copy of its bundle (`vendor/openbridge/make-classic.py` makes it), and the
land dots are a script (`land-dots.js`), not JSON.

Link directly to a view with `#view=sessions`, `#view=log`, `#view=history` or `#view=simulation`.
A URL hash sets the starting state, for example `#users-1500`, `#users-80&rate=1.5&hours=4&seed=123`, or `#users-50&follow=alice,gina&only` (two people as filters, shown alone).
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
- js-yaml 4.1.1 (MIT), in `vendor/js-yaml/`, to import older browser saves.
- d3 7.9.0 (ISC), in `vendor/d3/`, for line bundling, the swarm's forces and the tree's rows.
- Land dots precomputed from Natural Earth 110m land (public domain), via world-atlas 2.0.2.
