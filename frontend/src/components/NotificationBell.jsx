"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, CalendarClock, CheckCheck } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/services/api";
import { queryKeys, STALE } from "@/lib/queryClient";
import { formatDateTime } from "@/lib/format";

export default function NotificationBell() {
  const { user, timeZone } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  const { data: items = [] } = useQuery({
    queryKey: queryKeys.notifications(user?.uid),
    enabled: Boolean(user?.uid),
    staleTime: STALE.LIVE,
    queryFn: () => getNotifications().then((r) => (Array.isArray(r.data) ? r.data : [])),
  });

  const unreadCount = items.filter((n) => !n.read).length;

  useEffect(() => {
    if (!open) return undefined;
    const onOutside = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    const onEsc = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onEsc);
    };
  }, [open]);

  const handleItemClick = async (item) => {
    setOpen(false);
    if (!item.read && user?.uid) {
      queryClient.setQueryData(queryKeys.notifications(user.uid), (prev = []) =>
        prev.map((n) => (n.id === item.id ? { ...n, read: true } : n))
      );
      markNotificationRead(item.id).catch(() => {});
    }
    if (item.link) router.push(item.link);
  };

  const handleMarkAll = async () => {
    if (!user?.uid || unreadCount === 0) return;
    queryClient.setQueryData(queryKeys.notifications(user.uid), (prev = []) =>
      prev.map((n) => ({ ...n, read: true }))
    );
    markAllNotificationsRead().catch(() => {});
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={unreadCount > 0 ? `Notifications (${unreadCount} unread)` : "Notifications"}
        aria-expanded={open}
        className="relative w-9 h-9 rounded-lg border border-[#E6DFD5] bg-white text-[#524B45] hover:bg-[#FAF7F2] hover:text-[#1F1B18] inline-flex items-center justify-center transition-colors"
      >
        <Bell className="w-4 h-4" aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#C2410C] text-white text-[10px] font-bold flex items-center justify-center tabular-nums ring-2 ring-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Notifications"
          className="absolute right-0 mt-2 w-[330px] max-w-[90vw] rounded-2xl bg-white border border-[#E6DFD5] shadow-soft-lg z-50 overflow-hidden"
        >
          <div className="px-4 py-3 border-b border-[#EFE9E0] flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-[#1F1B18]">Notifications</span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAll}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#9A3412] hover:underline"
              >
                <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-[340px] overflow-y-auto divide-y divide-[#F0EBE2]">
            {items.length === 0 ? (
              <div className="px-4 py-8 text-center text-xs text-[#665E57]">
                No notifications yet.
              </div>
            ) : (
              items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleItemClick(item)}
                  className={`w-full text-left px-4 py-3 flex items-start gap-3 hover:bg-[#FAF7F2] transition-colors ${
                    item.read ? "bg-white" : "bg-[#FFF6EE]/60"
                  }`}
                >
                  <span
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                      item.type === "class_cancelled"
                        ? "bg-[#FEF2F2] text-[#B91C1C]"
                        : "bg-[#FFF0E5] text-[#C2410C]"
                    }`}
                  >
                    <CalendarClock className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-[#1F1B18] truncate">
                        {item.title}
                      </span>
                      {!item.read && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#C2410C] shrink-0" aria-hidden="true" />
                      )}
                    </div>
                    <p className="text-xs text-[#524B45] mt-0.5 leading-snug line-clamp-2">
                      {item.message}
                    </p>
                    {item.createdAt > 0 && (
                      <span className="text-[11px] text-[#665E57] mt-1 block tabular-nums">
                        {formatDateTime(item.createdAt, timeZone, true)}
                      </span>
                    )}
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
