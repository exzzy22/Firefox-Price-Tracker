# TODO

## Done in 0.7.0

### Archive items (pause tracking without deleting)

- [x] Optional `archivedAt?: number | null` on `TrackedItem` (additive, no
      migration; missing or null = active).
- [x] `setArchived { url, archived }` message, handled through `withTracked()`.
- [x] `selectDue` skips archived items (even forced / single-url checks);
      archiving clears `pending` and the unseen mark.
- [x] `visitUpdate`: a visit still records an archived item's price, directly
      and quietly.
- [x] Dashboard: Archive / Resume per item and an "Archived" filter; archived
      items are left out of the stats, warnings and badge.
- [x] Popup: "Archived" + "Resume tracking" on an archived product's page;
      archived items are left out of the list (link to the dashboard filter).
- [x] Resume clears `archivedAt` and checks right away. Decision: the first
      change after resuming notifies normally (it's a real change since the
      user last saw the price).
- [x] Export/Import keeps `archivedAt`.
- [x] Tests: skip, resume, import round trip.

### Mark changed items ("unseen" changes)

- [x] Optional `unseenChange: { at, from, fromRaw }`, set when a change is
      committed and notified, keeping the oldest `from`.
- [x] Popup: dot, "▼ 12% · was €X" line, sorted to the top, "Mark all as
      seen". Dashboard: highlight + notice, "Changed" filter, "Mark all as seen".
- [x] `markSeen { url? }`: opening the item (popup or dashboard), opening its
      History, clicking its notification, or all at once. Opening the popup
      doesn't clear marks.
- [x] Badge derived from the marks; `badgeCount` kept as its mirror.
- [x] Visit-originated changes aren't marked.
- [x] Tests: set, merge, clear, derived badge count.

### All-time low marker in history

- [x] Derived from `history` (`allTimeLow`), ties to the earliest entry,
      skipped for mixed currencies.
- [x] Dashboard history list tag and chart dot + caption.
- [x] Popup / dashboard: "All-time low" when at it, "Lowest €X (date)" otherwise.
- [x] "new all-time low" in the notification text.
- [x] Unit tests (ties, single entry, empty history, mixed currencies).
