/**
 * Formats an epoch timestamp into a concise, scannable label for gig workers.
 */
export function formatDueDate(epochMs: number, nowMs: number = Date.now()): string {
  const target = new Date(epochMs);
  const now = new Date(nowMs);

  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfTarget = new Date(
    target.getFullYear(),
    target.getMonth(),
    target.getDate()
  ).getTime();

  const dayDiff = Math.round((startOfTarget - startOfToday) / (24 * 60 * 60 * 1000));
  const timeString = target.toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });

  if (dayDiff === 0) {
    return `Today · ${timeString}`;
  }
  if (dayDiff === 1) {
    return `Tomorrow · ${timeString}`;
  }
  if (dayDiff === -1) {
    return `Yesterday · ${timeString}`;
  }

  const dateString = target.toLocaleDateString([], {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
  return `${dateString} · ${timeString}`;
}

/**
 * Formats due time cleanly inside a date-grouped section (avoids repeating "Today").
 */
export function formatTimeForSection(
  epochMs: number,
  sectionKey: 'overdue' | 'earlier' | 'today' | 'tomorrow' | 'upcoming',
  nowMs: number = Date.now()
): string {
  if (sectionKey === 'today' || sectionKey === 'tomorrow') {
    return new Date(epochMs).toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
    });
  }
  return formatDueDate(epochMs, nowMs);
}

export function formatSyncTime(epochMs: number | null): string {
  if (!epochMs) {
    return 'Not synced yet';
  }
  return `Synced ${new Date(epochMs).toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  })}`;
}
