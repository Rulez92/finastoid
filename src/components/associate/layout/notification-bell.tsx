"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Badge, Drawer, Grid, Popover } from "antd";
import {
  Ban,
  Bell,
  CheckCheck,
  CircleX,
  Landmark,
  PackageCheck,
  RotateCcw,
  UserCheck,
  UserX,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  getStockistBellData,
  markStockistNotificationRead,
  markAllStockistNotificationsRead,
  clearStockistNotification,
  clearAllStockistNotifications,
  type StockistBellData,
} from "@/lib/stockist/notification-actions";
import type { Notification } from "@/lib/admin/notifications";

// Stockist header bell: bulk order steps and affiliate request decisions.
// Same look and behavior as the affiliate bell. Polls every 60s so the
// badge stays fresh without a manual refresh.

const POLL_MS = 60_000;

const relativeTime = (iso: string) => {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.round(diffMs / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
};

// Icon and tone by notification type. Anything unknown gets a plain bell.
const ICONS: Record<
  string,
  { icon: LucideIcon; tone: "good" | "bad" | "warn" }
> = {
  bulk_order_quoted: { icon: Landmark, tone: "good" },
  bulk_order_approved: { icon: PackageCheck, tone: "good" },
  bulk_order_returned: { icon: RotateCcw, tone: "warn" },
  bulk_order_rejected: { icon: CircleX, tone: "bad" },
  bulk_order_cancelled: { icon: Ban, tone: "bad" },
  request_approved: { icon: UserCheck, tone: "good" },
  request_rejected: { icon: UserX, tone: "bad" },
};

function TypeIcon({ type, isRead }: { type: string; isRead: boolean }) {
  const config = ICONS[type];
  const Icon = config?.icon ?? Bell;
  const tone = isRead
    ? "bg-cream text-warm-gray"
    : config?.tone === "bad"
      ? "bg-red-50 text-red-600"
      : config?.tone === "warn"
        ? "bg-copper/15 text-copper"
        : "bg-green-bg text-green";
  return (
    <span
      className={cn(
        "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full",
        tone,
      )}
    >
      <Icon className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
    </span>
  );
}

export function StockistNotificationBell() {
  const router = useRouter();
  const [data, setData] = useState<StockistBellData>({
    notifications: [],
    unreadCount: 0,
  });
  const [open, setOpen] = useState(false);
const isMobile = Grid.useBreakpoint().md === false;
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

 
    // Stops an older response from undoing a change the user just made.
  const pendingRef = useRef(0);
  const versionRef = useRef(0);

  const refresh = useCallback(async () => {
    const version = versionRef.current;
    try {
      const next = await getStockistBellData();
      if (version === versionRef.current && pendingRef.current === 0) {
        setData(next);
      }
    } catch {
      // keep the last data; the next poll will try again
    }
  }, []);

  useEffect(() => {
    void refresh();
    pollRef.current = setInterval(() => void refresh(), POLL_MS);
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [refresh]);
  // Save in the background, then sync once with the server.
  async function save(action: () => Promise<void>) {
    pendingRef.current += 1;
    versionRef.current += 1;
    try {
      await action();
    } catch {
      // the refresh below restores the real state
    } finally {
      pendingRef.current -= 1;
      if (pendingRef.current === 0) void refresh();
    }
  }

  // Updates one notification on screen and keeps the badge count right.
  function updateOne(id: string, remove: boolean) {
    setData((prev) => {
      const target = prev.notifications.find((n) => n.id === id);
      if (!target) return prev;
      return {
        notifications: remove
          ? prev.notifications.filter((n) => n.id !== id)
          : prev.notifications.map((n) =>
              n.id === id ? { ...n, isRead: true } : n,
            ),
        unreadCount: target.isRead
          ? prev.unreadCount
          : Math.max(0, prev.unreadCount - 1),
      };
    });
  }

  function handleMarkAllRead() {
    setData((prev) => ({
      notifications: prev.notifications.map((n) => ({ ...n, isRead: true })),
      unreadCount: 0,
    }));
    void save(markAllStockistNotificationsRead);
  }

  function handleClear(id: string) {
    updateOne(id, true);
    void save(() => clearStockistNotification(id));
  }

  function handleClearAll() {
    setData({ notifications: [], unreadCount: 0 });
    void save(clearAllStockistNotifications);
  }

  function handleNotificationClick(n: Notification) {
    setOpen(false);
    if (!n.isRead) {
      updateOne(n.id, false);
      void save(() => markStockistNotificationRead(n.id));
    }
    if (n.link) router.push(n.link);
  }
  // async function handleMarkAllRead() {
  //   await markAllStockistNotificationsRead();
  //   void refresh();
  // }

  // async function handleClear(id: string) {
  //   await clearStockistNotification(id);
  //   void refresh();
  // }

  // async function handleClearAll() {
  //   await clearAllStockistNotifications();
  //   void refresh();
  // }

  // async function handleNotificationClick(n: Notification) {
  //   if (!n.isRead) {
  //     await markStockistNotificationRead(n.id);
  //     void refresh();
  //   }
  //   setOpen(false);
  //   if (n.link) router.push(n.link);
  // }

  const hasAnything = data.notifications.length > 0;

  const panel = (
        <div className="w-full py-1 md:w-[340px]">
          <div className="flex items-center justify-between px-3 py-2">
            <h3 className="font-sans text-[14px] font-medium text-espresso">
              Notifications
            </h3>
            <div className="flex items-center gap-3">
              {data.unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  className="flex cursor-pointer items-center gap-1 font-sans text-[12px] text-copper hover:text-espresso"
                >
                  <CheckCheck
                    className="h-3.5 w-3.5"
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                  Mark all read
                </button>
              )}
              {hasAnything && (
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="cursor-pointer font-sans text-[12px] text-warm-gray hover:text-espresso"
                >
                  Clear all
                </button>
              )}
            </div>
          </div>

          <div className="md:max-h-[360px] overflow-y-auto">
            {!hasAnything ? (
              <div className="flex flex-col items-center justify-center px-4 py-10 text-center">
                <Bell
                  className="h-5 w-5 text-warm-gray"
                  strokeWidth={1.4}
                  aria-hidden="true"
                />
                <p className="mt-2 font-sans text-[13px] text-warm-gray">
                  You&apos;re all caught up
                </p>
              </div>
            ) : (
              <div className="border-t border-border px-3 pb-2 pt-2">
                {data.notifications.map((n) => (
                  <div
                    key={n.id}
                    className="flex items-start gap-1 rounded-lg transition-colors hover:bg-cream-soft"
                  >
                    <button
                      type="button"
                      onClick={() => handleNotificationClick(n)}
                      className="flex min-w-0 flex-1 cursor-pointer items-start gap-2.5 px-1.5 py-2 text-left"
                    >
                      <TypeIcon type={n.type} isRead={n.isRead} />
                      <span className="min-w-0 flex-1">
                        <span
                          className={cn(
                            "block truncate font-sans text-[13px]",
                            n.isRead
                              ? "text-espresso/70"
                              : "font-medium text-espresso",
                          )}
                        >
                          {n.title}
                        </span>
                        <span className="block font-sans text-[12px] text-warm-gray">
                          {n.message}
                        </span>
                      </span>
                      <span className="mt-1 shrink-0 font-sans text-[11px] text-warm-gray">
                        {relativeTime(n.createdAt)}
                      </span>
                    </button>
                    <button
                      type="button"
                      aria-label="Clear notification"
                      onClick={() => handleClear(n.id)}
                      className="mt-2 flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-warm-gray hover:bg-cream hover:text-espresso"
                    >
                      <X
                        className="h-3.5 w-3.5"
                        strokeWidth={1.8}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
  );

  const bellButton = (
      <button
        type="button"
        onClick={isMobile ? () => setOpen(true) : undefined}
        aria-label={`Notifications${data.unreadCount > 0 ? `, ${data.unreadCount} unread` : ""}`}
        className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-espresso/80 transition-colors hover:bg-cream-soft hover:text-espresso"
      >
        <Badge
          count={data.unreadCount}
          size="small"
          offset={[-2, 2]}
          color="var(--color-copper)"
        >
          <Bell className="h-[19px] w-[19px]" strokeWidth={1.6} />
        </Badge>
      </button>
  );

  if (isMobile) {
    return (
      <>
        {bellButton}
        <Drawer
          open={open}
          onClose={() => setOpen(false)}
          placement="right"
          size="100%"
          styles={{ body: { padding: 0 } }}
        >
          {panel}
        </Drawer>
      </>
    );
  }

  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      trigger="click"
      placement="bottomRight"
      classNames={{ root: "aff-bell-popover" }}
      arrow={false}
      content={panel}
      styles={{ container: { padding: 0, borderRadius: 16 } }}
    >
      {bellButton}
    </Popover>
  );
}
