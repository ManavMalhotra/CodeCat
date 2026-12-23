"use client";

import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarDays, Clock, Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import Layout from "@/components/Layout";
import { Badge, CardSkeleton, EmptyState, Modal, SectionCard } from "@/components/ui";
import {
  getTeacherAvailability,
  addAvailabilitySlot,
  deleteAvailabilitySlot,
} from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { queryKeys } from "@/lib/queryClient";
import { formatDate, formatHour, toDateKey } from "@/lib/format";

const HOURS = Array.from({ length: 15 }, (_, i) => i + 7); // 7 AM - 9 PM
const EMPTY_SINGLE = { date: toDateKey(new Date()), startHour: "16", endHour: "17" };
const EMPTY_BULK = { startDate: toDateKey(new Date()), mode: "1", fromHour: "16", toHour: "20" };

function padHour(h) {
  return `${String(h).padStart(2, "0")}:00`;
}

export default function Availability() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [showAdd, setShowAdd] = useState(false);
  const [showBulk, setShowBulk] = useState(false);
  const [singleForm, setSingleForm] = useState(EMPTY_SINGLE);
  const [bulkForm, setBulkForm] = useState(EMPTY_BULK);
  const [saving, setSaving] = useState(false);

  const slotsQ = useQuery({
    queryKey: queryKeys.teacherAvailability(user?.uid),
    enabled: Boolean(user?.uid),
    queryFn: () => getTeacherAvailability(user.uid).then((r) => r.data || []),
  });

  const slots = slotsQ.data || [];
  const loading = slotsQ.isLoading;

  const fetchSlots = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.teacherAvailability(user?.uid) }),
      queryClient.invalidateQueries({ queryKey: queryKeys.allAvailability }),
    ]);

  const handleAddSingle = async (e) => {
    e.preventDefault();
    const startH = Number(singleForm.startHour);
    const endH = Number(singleForm.endHour);
    if (!singleForm.date || startH >= endH) {
      toast.error("Choose a valid date and end time after start time.");
      return;
    }
    setSaving(true);
    try {
      await addAvailabilitySlot({
        teacherId: user.uid,
        date: singleForm.date,
        startTime: padHour(startH),
        endTime: padHour(endH),
        status: "available",
      });
      toast.success("Availability slot added");
      setShowAdd(false);
      await fetchSlots();
    } catch (err) {
      toast.error(err.message || "Failed to add slot");
    } finally {
      setSaving(false);
    }
  };

  const handleBulkAdd = async (e) => {
    e.preventDefault();
    const fromH = Number(bulkForm.fromHour);
    const toH = Number(bulkForm.toHour);
    if (!bulkForm.startDate || fromH >= toH) {
      toast.error("Choose a valid date and later end time.");
      return;
    }
    setSaving(true);
    try {
      const base = new Date(`${bulkForm.startDate}T12:00:00`);
      const span = bulkForm.mode === "1" ? 1 : 7;
      const tasks = [];
      for (let i = 0; i < span; i += 1) {
        const d = new Date(base);
        d.setDate(base.getDate() + i);
        const dow = d.getDay();
        if (bulkForm.mode === "5" && (dow === 0 || dow === 6)) continue;
        const dateKey = toDateKey(d);
        for (let h = fromH; h < toH; h += 1) {
          const startStr = padHour(h);
          const exists = slots.some((s) => s.date === dateKey && s.startTime === startStr);
          if (!exists) {
            tasks.push(
              addAvailabilitySlot({
                teacherId: user.uid,
                date: dateKey,
                startTime: startStr,
                endTime: padHour(h + 1),
                status: "available",
              })
            );
          }
        }
      }
      if (tasks.length === 0) {
        toast("All selected hours are already published.");
      } else {
        await Promise.all(tasks);
        toast.success(`Added ${tasks.length} ${tasks.length === 1 ? "slot" : "slots"}`);
      }
      setShowBulk(false);
      await fetchSlots();
    } catch (err) {
      toast.error(err.message || "Failed to add bulk slots");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (slot) => {
    if (!window.confirm("Remove this availability slot?")) return;
    try {
      await deleteAvailabilitySlot(slot.id);
      toast.success("Slot removed");
      queryClient.setQueryData(queryKeys.teacherAvailability(user?.uid), (prev = []) =>
        prev.filter((s) => s.id !== slot.id)
      );
      queryClient.invalidateQueries({ queryKey: queryKeys.allAvailability });
    } catch (err) {
      toast.error(err.message || "Failed to remove slot");
    }
  };

  const grouped = slots.reduce((acc, slot) => {
    const key = slot.date || "Unknown";
    if (!acc[key]) acc[key] = [];
    acc[key].push(slot);
    return acc;
  }, {});
  const sortedDates = Object.keys(grouped).sort();

  return (
    <Layout
      title="Availability"
      subtitle="Publish open teaching hours. Admins can also view and update your schedule."
      actions={
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setShowBulk(true)} className="btn-secondary">
            <CalendarDays className="w-4 h-4" aria-hidden="true" />
            Bulk hours
          </button>
          <button type="button" onClick={() => setShowAdd(true)} className="btn-primary">
            <Plus className="w-4 h-4" aria-hidden="true" />
            Add slot
          </button>
        </div>
      }
    >
      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      ) : slots.length === 0 ? (
        <div className="surface-card">
          <EmptyState
            icon={<Clock />}
            title="No availability published"
            description="Add open teaching hours so students and admins know when you can teach."
            action={
              <button type="button" onClick={() => setShowBulk(true)} className="btn-primary">
                Set weekly hours
              </button>
            }
          />
        </div>
      ) : (
        <div className="space-y-4">
          {sortedDates.map((date) => {
            const items = [...grouped[date]].sort((a, b) =>
              String(a.startTime || "").localeCompare(String(b.startTime || ""))
            );
            return (
              <SectionCard
                key={date}
                title={date !== "Unknown" ? formatDate(date, { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "Unscheduled"}
                description={`${items.length} ${items.length === 1 ? "slot" : "slots"}`}
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {items.map((slot) => (
                    <div
                      key={slot.id}
                      className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E6DFD5]"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Clock className="w-3.5 h-3.5 text-[#C2410C] shrink-0" aria-hidden="true" />
                        <span className="text-sm font-medium text-[#1F1B18] tabular-nums">
                          {slot.startTime} – {slot.endTime}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Badge variant={slot.status || "available"}>{slot.status || "available"}</Badge>
                        {slot.status !== "booked" && (
                          <button
                            type="button"
                            onClick={() => handleDelete(slot)}
                            aria-label={`Remove ${slot.startTime} slot`}
                            className="w-7 h-7 rounded-lg text-[#665E57] hover:text-[#B91C1C] hover:bg-[#FEF2F2] inline-flex items-center justify-center transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </SectionCard>
            );
          })}
        </div>
      )}

      {/* Single Slot Modal */}
      <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} title="Add availability slot">
        <form onSubmit={handleAddSingle} className="space-y-4">
          <div>
            <label htmlFor="slot-date" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
              Date
            </label>
            <input
              id="slot-date"
              type="date"
              min={toDateKey(new Date())}
              value={singleForm.date}
              onChange={(e) => setSingleForm((p) => ({ ...p, date: e.target.value }))}
              className="input-field"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="slot-start" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
                Start
              </label>
              <select
                id="slot-start"
                value={singleForm.startHour}
                onChange={(e) => setSingleForm((p) => ({ ...p, startHour: e.target.value }))}
                className="input-field"
              >
                {HOURS.map((h) => (
                  <option key={h} value={h}>{formatHour(h)}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="slot-end" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
                End
              </label>
              <select
                id="slot-end"
                value={singleForm.endHour}
                onChange={(e) => setSingleForm((p) => ({ ...p, endHour: e.target.value }))}
                className="input-field"
              >
                {HOURS.map((h) => (
                  <option key={h + 1} value={h + 1}>{formatHour(h + 1)}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setShowAdd(false)} className="btn-ghost">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? "Saving..." : "Add slot"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Bulk Hours Modal */}
      <Modal isOpen={showBulk} onClose={() => setShowBulk(false)} title="Set bulk teaching hours">
        <form onSubmit={handleBulkAdd} className="space-y-4">
          <div>
            <label htmlFor="bulk-date" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
              Starting date
            </label>
            <input
              id="bulk-date"
              type="date"
              min={toDateKey(new Date())}
              value={bulkForm.startDate}
              onChange={(e) => setBulkForm((p) => ({ ...p, startDate: e.target.value }))}
              className="input-field"
              required
            />
          </div>
          <div>
            <label htmlFor="bulk-mode" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
              Apply to
            </label>
            <select
              id="bulk-mode"
              value={bulkForm.mode}
              onChange={(e) => setBulkForm((p) => ({ ...p, mode: e.target.value }))}
              className="input-field"
            >
              <option value="1">Selected day only</option>
              <option value="5">Weekdays over next 7 days</option>
              <option value="7">All 7 days</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="bulk-from" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
                From
              </label>
              <select
                id="bulk-from"
                value={bulkForm.fromHour}
                onChange={(e) => setBulkForm((p) => ({ ...p, fromHour: e.target.value }))}
                className="input-field"
              >
                {HOURS.map((h) => (
                  <option key={h} value={h}>{formatHour(h)}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="bulk-to" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
                Until
              </label>
              <select
                id="bulk-to"
                value={bulkForm.toHour}
                onChange={(e) => setBulkForm((p) => ({ ...p, toHour: e.target.value }))}
                className="input-field"
              >
                {HOURS.map((h) => (
                  <option key={h + 1} value={h + 1}>{formatHour(h + 1)}</option>
                ))}
              </select>
            </div>
          </div>
          <p className="text-xs text-[#665E57]">
            Creates 1-hour available slots and skips any hour that is already published.
          </p>
          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setShowBulk(false)} className="btn-ghost">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? "Publishing..." : "Publish hours"}
            </button>
          </div>
        </form>
      </Modal>
    </Layout>
  );
}
