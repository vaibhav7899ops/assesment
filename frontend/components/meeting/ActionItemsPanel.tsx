"use client";

import { useState } from "react";
import { CheckIcon, PlusIcon, TrashIcon } from "@/components/Icons";
import { useToast } from "@/components/providers/ToastProvider";
import { api } from "@/lib/api";
import type { ActionItem } from "@/lib/types";

export function ActionItemsPanel({
  meetingId,
  items,
  onChange,
}: {
  meetingId: number;
  items: ActionItem[];
  onChange: (items: ActionItem[]) => void;
}) {
  const { toast } = useToast();
  const [newText, setNewText] = useState("");
  const [newAssignee, setNewAssignee] = useState("");
  const [busy, setBusy] = useState(false);

  const done = items.filter((i) => i.completed).length;

  const toggle = async (item: ActionItem) => {
    // optimistic update
    onChange(items.map((i) => (i.id === item.id ? { ...i, completed: !i.completed } : i)));
    try {
      await api.updateActionItem(meetingId, item.id, { completed: !item.completed });
    } catch {
      onChange(items); // revert
      toast("Could not update item", "error");
    }
  };

  const remove = async (item: ActionItem) => {
    const prev = items;
    onChange(items.filter((i) => i.id !== item.id));
    try {
      await api.deleteActionItem(meetingId, item.id);
      toast("Action item deleted", "info");
    } catch {
      onChange(prev);
      toast("Could not delete item", "error");
    }
  };

  const add = async () => {
    if (!newText.trim()) return;
    setBusy(true);
    try {
      const created = await api.addActionItem(meetingId, {
        text: newText.trim(),
        assignee: newAssignee.trim(),
      });
      onChange([...items, created]);
      setNewText("");
      setNewAssignee("");
      toast("Action item added", "success");
    } catch {
      toast("Could not add item", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Action items</h3>
        {items.length > 0 && (
          <span className="text-xs text-slate-400">
            {done}/{items.length} done
          </span>
        )}
      </div>

      <div className="space-y-2">
        {items.map((item) => (
          <div
            key={item.id}
            className="group flex items-start gap-3 rounded-lg border border-slate-100 p-3 dark:border-slate-800"
          >
            <button
              onClick={() => toggle(item)}
              className={`mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-md border transition ${
                item.completed
                  ? "border-emerald-500 bg-emerald-500 text-white"
                  : "border-slate-300 hover:border-brand-400 dark:border-slate-600"
              }`}
              aria-label="Toggle complete"
            >
              {item.completed && <CheckIcon width={13} height={13} />}
            </button>
            <div className="min-w-0 flex-1">
              <p
                className={`text-sm ${
                  item.completed
                    ? "text-slate-400 line-through"
                    : "text-slate-700 dark:text-slate-200"
                }`}
              >
                {item.text}
              </p>
              {item.assignee && (
                <p className="mt-0.5 text-xs text-brand-600 dark:text-brand-300">
                  @{item.assignee}
                </p>
              )}
            </div>
            <button
              onClick={() => remove(item)}
              className="text-slate-300 opacity-0 transition hover:text-rose-500 group-hover:opacity-100"
              aria-label="Delete"
            >
              <TrashIcon width={16} height={16} />
            </button>
          </div>
        ))}
        {items.length === 0 && (
          <p className="rounded-lg border border-dashed border-slate-200 p-4 text-center text-sm text-slate-400 dark:border-slate-700">
            No action items yet. Add one below.
          </p>
        )}
      </div>

      <div className="space-y-2 rounded-lg bg-slate-50 p-3 dark:bg-slate-800/50">
        <input
          className="input text-sm"
          placeholder="New action item…"
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
        />
        <div className="flex gap-2">
          <input
            className="input text-sm"
            placeholder="Assignee (optional)"
            value={newAssignee}
            onChange={(e) => setNewAssignee(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && add()}
          />
          <button className="btn-primary flex-shrink-0" onClick={add} disabled={busy}>
            <PlusIcon width={16} height={16} /> Add
          </button>
        </div>
      </div>
    </div>
  );
}
