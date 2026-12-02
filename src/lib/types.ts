// Shared types for storage, messages, and parsed prices.

export interface PriceHit {
  price: number;
  raw: string;
  // ISO 4217 code when known (structured data, or an unambiguous symbol).
  currency?: string | null;
  // Which detector matched, e.g. "json-ld", "meta", "site:amazon". Debug aid.
  source?: string;
}

export interface NormalizedPrice {
  raw: string;
  price: number | null;
  currencySymbol: string | null;
}

export interface HistoryEntry {
  ts: number;
  price: number | null;
  raw: string;
}

// A changed price seen once but not yet confirmed by a second observation.
// Guards against sites that briefly serve a wrong price (cache flips,
// flash-sale boundaries), which used to cause false notifications.
export interface PendingPrice {
  price: number;
  raw: string;
  currency?: string | null;
  firstSeen: number;
  // 'visit' when first seen by the content script; those commit silently.
  source?: 'check' | 'visit';
}

export interface TrackedItem {
  url: string;
  title: string;
  lastPrice: number | null;
  lastRaw: string;
  selector: string | null;
  image?: string | null;
  updatedAt: number;
  lastChecked: number;
  history: HistoryEntry[];
  // Consecutive background-check failures. Reset to 0 when a price is found.
  // When >= FAIL_WARN_THRESHOLD, the UI surfaces a warning so the user knows
  // the item can't be auto-checked (typically a JS-rendered page).
  failedChecks?: number;
  // ISO 4217 code for lastPrice, when known.
  currency?: string | null;
  // Why the last background check failed ("HTTP 403", "No price found", ...).
  lastError?: string | null;
  // When the item was first tracked.
  addedAt?: number;
  pending?: PendingPrice | null;
  // Set once by the v0.4 upgrade migration. The first price change after the
  // upgrade may only reflect the improved detector (e.g. the shown price
  // instead of the cheapest variant), so it is recorded without notifying.
  quietNextChange?: boolean;
  // Target prices set by the user. Absent (or null) means no alert.
  alert?: PriceAlert | null;
  // When the user archived the item. Archived items keep their history and
  // alert but aren't checked in the background; absent (or null) = active.
  archivedAt?: number | null;
  // A notified price change the user hasn't looked at yet. Drives the
  // highlight in the popup and dashboard and the toolbar badge count.
  unseenChange?: UnseenChange | null;
}

// `from` is the price the user last saw: when several changes arrive before
// they look, it stays the oldest one.
export interface UnseenChange {
  at: number;
  from: number;
  fromRaw: string;
}

// Per-item price alert. While one is set it replaces the global `notifyOn`
// filter for that item (see notifyReason in src/lib/tracking.ts). At least
// one bound is set, and below < above when both are.
export interface PriceAlert {
  // Notify when the price falls to this value or lower.
  below: number | null;
  // Notify when the price rises to this value or higher.
  above: number | null;
}

export type AlertSide = 'below' | 'above';

export interface LastDetected {
  url: string;
  price: number;
  raw: string;
  title: string | null;
  image?: string | null;
  currency?: string | null;
  updatedAt: number;
}

export type NotifyOn = 'any' | 'drop';

export interface StorageShape {
  tracked?: TrackedItem[];
  checkIntervalMinutes?: number;
  // Mirrors the toolbar badge: the number of active items with an
  // unseenChange (it used to be a separate counter).
  badgeCount?: number;
  normalizedV2?: boolean;
  normalizedV3?: boolean;
  lastDetected?: LastDetected;
  notifyOn?: NotifyOn;
  lastRunAt?: number;
}

// Message contract between UI/content/background. Discriminated by `action`.
// The background is the only writer of `tracked`; everything else asks it.

export interface GetPriceMessage { action: 'getPrice'; }
export interface StartSelectMessage { action: 'startSelect'; }
export interface IsProductPageMessage { action: 'isProductPage'; }
export interface RunCheckMessage { action: 'runCheck'; force?: boolean; url?: string; }

export interface PickedItem {
  url: string;
  selector: string | null;
  raw: string;
  price: number | null;
  title: string | null;
  image?: string | null;
  currency?: string | null;
}

export interface ManualSelectResultMessage {
  action: 'manualSelectResult';
  item: PickedItem;
}
export interface TrackItemMessage { action: 'trackItem'; item: PickedItem; }
export interface RemoveItemMessage { action: 'removeItem'; url: string; }
export interface VisitUpdateMessage {
  action: 'visitUpdate';
  url: string;
  price: number;
  raw: string;
  currency?: string | null;
  image?: string | null;
}
export interface ImportItemsMessage { action: 'importItems'; items: unknown[]; }
// alert: null removes the item's alert.
export interface SetAlertMessage { action: 'setAlert'; url: string; alert: PriceAlert | null; }
// archived: false resumes the item and checks it right away.
export interface SetArchivedMessage { action: 'setArchived'; url: string; archived: boolean; }
// Clears the unseen-change mark of one item, or of every item without a url.
export interface MarkSeenMessage { action: 'markSeen'; url?: string; }

export type Message =
  | GetPriceMessage
  | StartSelectMessage
  | IsProductPageMessage
  | RunCheckMessage
  | ManualSelectResultMessage
  | TrackItemMessage
  | RemoveItemMessage
  | VisitUpdateMessage
  | ImportItemsMessage
  | SetAlertMessage
  | SetArchivedMessage
  | MarkSeenMessage;

export interface GetPriceResponse {
  price?: number;
  raw?: string;
  title?: string | null;
  image?: string | null;
  currency?: string | null;
}

export interface StartSelectResponse {
  selector?: string | null;
  raw?: string;
  price?: number | null;
  title?: string | null;
}

export interface RunCheckResponse {
  checked: number;
  skipped: number;
  changed?: number;
  failed?: number;
  durationMs: number;
}

export interface ImportResponse {
  added: number;
  updated: number;
  skipped: number;
}

// Injected into the shop-API resolvers (src/lib/kwstore.ts, dmstore.ts) so
// they stay free of browser APIs and testable.
export type FetchJson = (url: string, init?: RequestInit) => Promise<unknown>;

export interface FindPriceOptions {
  hostname?: string;
  preferredSelector?: string | null;
  // Page URL, used to pick the matching variant of a schema.org ProductGroup.
  pageUrl?: string;
  // Clock for sale-date checks (tests).
  now?: number;
}
