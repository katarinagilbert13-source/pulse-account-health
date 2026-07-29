import { useCallback, useEffect, useState } from "react";
import { StickyNote, Trash2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { db } from "@/data/client";
import { CURRENT_USER } from "@/data/seed";
import { formatDate } from "@/lib/utils";

const MAX_NOTES = 5;
const MAX_WORDS = 250;

function wordCount(text) {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

/** Free-text notes on an account. Stored locally in the browser. */
export default function NotesSection({ accountId }) {
  const [notes, setNotes] = useState([]);
  const [draft, setDraft] = useState("");
  const [saving, setSaving] = useState(false);

  const refresh = useCallback(async () => {
    setNotes(await db.notes.listByAccount(accountId));
  }, [accountId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const words = wordCount(draft);
  const atNoteLimit = notes.length >= MAX_NOTES;
  const overWordLimit = words > MAX_WORDS;
  const canSave = draft.trim() && !atNoteLimit && !overWordLimit && !saving;

  async function handleAdd(event) {
    event.preventDefault();
    if (!canSave) return;

    setSaving(true);
    await db.notes.create({
      account_id: accountId,
      text: draft.trim(),
      author_name: CURRENT_USER.full_name,
    });
    setDraft("");
    setSaving(false);
    refresh();
  }

  async function handleDelete(noteId) {
    await db.notes.remove(noteId);
    refresh();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <StickyNote className="h-4 w-4" />
          Notes
        </CardTitle>
        <CardDescription>
          Context for whoever picks this account up next. Up to {MAX_NOTES} notes,{" "}
          {MAX_WORDS} words each.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {notes.length > 0 && (
          <ul className="space-y-3">
            {notes.map((note) => (
              <li key={note.id} className="rounded-md border p-3">
                <div className="flex items-start justify-between gap-3">
                  <p className="flex-1 whitespace-pre-wrap text-sm">{note.text}</p>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(note.id)}
                    aria-label="Delete note"
                  >
                    <Trash2 className="h-4 w-4 text-muted-foreground" />
                  </Button>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  {note.author_name} · {formatDate(note.created_date)}
                </p>
              </li>
            ))}
          </ul>
        )}

        <form onSubmit={handleAdd} className="space-y-2">
          <Textarea
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder={
              atNoteLimit
                ? "Note limit reached — delete one to add another."
                : "What should the next person know?"
            }
            disabled={atNoteLimit}
            rows={3}
          />
          <div className="flex items-center justify-between">
            <span
              className={
                overWordLimit ? "text-xs text-rose-600" : "text-xs text-muted-foreground"
              }
            >
              {words} / {MAX_WORDS} words
            </span>
            <Button type="submit" size="sm" disabled={!canSave}>
              {saving ? "Saving…" : "Add note"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
