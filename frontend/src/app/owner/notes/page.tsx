"use client";

import { FormEvent, useEffect, useState } from "react";
import { DashboardShell } from "@/components/shared/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { OWNER_NAV } from "@/data/ownerNav";
import { ownerOpsApi } from "@/services/ownerOpsApi";

export interface OwnerNoteItem {
  id: number;
  title: string;
  content: string;
  mediaName?: string;
  mediaType?: string;
  mediaUrl?: string;
  createdAt: string;
}

const STORAGE_KEY = "localhub_owner_notes";

export default function OwnerNotesPage() {
  const [notes, setNotes] = useState<OwnerNoteItem[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as OwnerNoteItem[]) : [];
    } catch {
      return [];
    }
  });
  const [usingApi, setUsingApi] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [mediaName, setMediaName] = useState<string | undefined>();
  const [mediaType, setMediaType] = useState<string | undefined>();
  const [mediaUrl, setMediaUrl] = useState<string | undefined>();
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const apiNotes = await ownerOpsApi.getNotes();
        if (!active) return;
        setUsingApi(true);
        setNotes(
          apiNotes.map((n) => ({
            id: n.id,
            title: n.title,
            content: n.content ?? "",
            mediaName: n.mediaName ?? undefined,
            mediaType: n.mediaType ?? undefined,
            createdAt: n.createdAt.split("T")[0],
          }))
        );
      } catch {
        // Keep localStorage fallback when backend is offline
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleFileChange = (file?: File) => {
    if (!file) return;
    setMediaName(file.name);
    setMediaType(file.type);
    if (file.type.startsWith("video/") || file.type.startsWith("image/")) {
      const url = URL.createObjectURL(file);
      setMediaUrl(url);
    } else {
      setMediaUrl(undefined);
    }
  };

  const handleAddNote = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    let newItem: OwnerNoteItem = {
      id: Date.now(),
      title: title.trim(),
      content: content.trim(),
      mediaName,
      mediaType,
      mediaUrl,
      createdAt: new Date().toLocaleDateString(),
    };

    try {
      const saved = await ownerOpsApi.createNote({
        title: newItem.title,
        content: newItem.content || undefined,
        mediaName: newItem.mediaName,
        mediaType: newItem.mediaType,
      });
      setUsingApi(true);
      newItem = {
        ...newItem,
        id: saved.id,
        createdAt: saved.createdAt.split("T")[0],
      };
    } catch {
      // Fallback persisted to localStorage below
    }

    const updated = [newItem, ...notes];
    setNotes(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setTitle("");
    setContent("");
    setMediaName(undefined);
    setMediaType(undefined);
    setMediaUrl(undefined);
    setMessage("Note saved! It is now visible on your Overview page.");
  };

  const handleDelete = async (id: number) => {
    const updated = notes.filter((n) => n.id !== id);
    setNotes(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    if (usingApi) {
      try {
        await ownerOpsApi.deleteNote(id);
      } catch {
        // Removed locally
      }
    }
  };

  return (
    <DashboardShell title="Owner Notes & Media" requiredRole="OWNER" navItems={OWNER_NAV}>
      <Card>
        <h2 className="text-base font-semibold text-foreground">Add Note or Upload Video / File</h2>
        {message && <p className="mt-2 text-sm text-primary">{message}</p>}
        <form onSubmit={(e) => void handleAddNote(e)} className="mt-4 space-y-4">
          <Input
            label="Title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. House Tour Video or Water Tank Schedule"
          />
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-foreground">Write Note</label>
            <textarea
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write instructions, property rules, or reminders..."
              className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-foreground">
              Upload Video or File (Optional)
            </label>
            <input
              type="file"
              accept="video/*,image/*,.pdf,.doc,.docx,.txt"
              onChange={(e) => handleFileChange(e.target.files?.[0])}
              className="block w-full text-sm text-muted file:mr-4 file:rounded-lg file:border-0 file:bg-primary/10 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-primary hover:file:bg-primary/20"
            />
            {mediaName && (
              <p className="text-xs text-muted">Selected: {mediaName}</p>
            )}
          </div>
          <Button type="submit">Save Note</Button>
        </form>
      </Card>

      <div className="space-y-3">
        {notes.map((n) => (
          <Card key={n.id}>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-foreground">{n.title}</h3>
              <div className="flex items-center gap-2">
                <Badge variant="default">{n.createdAt}</Badge>
                <Button size="sm" variant="ghost" onClick={() => void handleDelete(n.id)}>
                  Delete
                </Button>
              </div>
            </div>
            {n.content && <p className="mt-2 text-sm text-muted">{n.content}</p>}
            {n.mediaName && (
              <p className="mt-2 text-xs font-medium text-primary">
                Attached: {n.mediaName}
              </p>
            )}
          </Card>
        ))}
      </div>
    </DashboardShell>
  );
}
