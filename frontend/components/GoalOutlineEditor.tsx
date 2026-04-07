"use client";

import * as React from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import LinearProgress from "@mui/material/LinearProgress";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import {
  draftGoalOutline,
  getGoalOutline,
  saveGoalOutline,
  type OutlineSection,
  type SavedOutline,
} from "@/lib/goals-api";

function cloneSections(s: OutlineSection[]): OutlineSection[] {
  return s.map((sec) => ({
    title: sec.title,
    items: [...sec.items],
  }));
}

export function GoalOutlineEditor({ goalId }: { goalId: string }) {
  const [outline, setOutline] = React.useState<SavedOutline | null>(null);
  const [sections, setSections] = React.useState<OutlineSection[]>([]);
  const [promptContext, setPromptContext] = React.useState("");
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [actionError, setActionError] = React.useState<string | null>(null);
  const [loadingOutline, setLoadingOutline] = React.useState(true);
  const [generating, setGenerating] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [fromAiDraft, setFromAiDraft] = React.useState(false);

  const load = React.useCallback(async () => {
    setLoadError(null);
    try {
      const o = await getGoalOutline(goalId);
      setOutline(o);
      setSections(o ? cloneSections(o.sections) : []);
      setFromAiDraft(false);
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : "Failed to load outline");
      setSections([]);
    } finally {
      setLoadingOutline(false);
    }
  }, [goalId]);

  React.useEffect(() => {
    void load();
  }, [load]);

  function markEdited() {
    setFromAiDraft(false);
  }

  function updateSection(i: number, patch: Partial<OutlineSection>) {
    markEdited();
    setSections((prev) =>
      prev.map((s, j) => (j === i ? { ...s, ...patch } : s))
    );
  }

  function updateItemsText(i: number, text: string) {
    const items = text
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    updateSection(i, { items: items.length ? items : [""] });
  }

  async function handleGenerate() {
    setActionError(null);
    setGenerating(true);
    try {
      const draft = await draftGoalOutline(goalId, {
        promptContext: promptContext.trim() || undefined,
      });
      setSections(cloneSections(draft.sections));
      setFromAiDraft(true);
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Generation failed");
    } finally {
      setGenerating(false);
    }
  }

  async function handleSave() {
    if (sections.length === 0) {
      setActionError("Add at least one section before saving.");
      return;
    }
    for (const s of sections) {
      if (!s.title.trim()) {
        setActionError("Each section needs a title.");
        return;
      }
      if (s.items.length === 0 || !s.items.some((x) => x.trim())) {
        setActionError("Each section needs at least one item.");
        return;
      }
    }
    setActionError(null);
    setSaving(true);
    try {
      const normalized = sections.map((s) => ({
        title: s.title.trim(),
        items: s.items.map((x) => x.trim()).filter(Boolean),
      }));
      const saved = await saveGoalOutline(goalId, {
        sections: normalized,
        source: fromAiDraft ? "ai" : "manual",
      });
      setOutline(saved);
      setSections(cloneSections(saved.sections));
      setFromAiDraft(false);
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  function addSection() {
    markEdited();
    setSections((prev) => [...prev, { title: "", items: [""] }]);
  }

  function removeSection(i: number) {
    markEdited();
    setSections((prev) => prev.filter((_, j) => j !== i));
  }

  return (
    <Box sx={{ mt: 4, maxWidth: 720 }}>
      <Typography variant="h6" component="h2" gutterBottom fontWeight={600}>
        Learning outline
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Generate a draft with Gemini (server-side), edit freely, then save. Requires{" "}
        <code>GOOGLE_AI_API_KEY</code> on the API.
      </Typography>

      {loadingOutline ? (
        <Typography color="text.secondary">Loading outline…</Typography>
      ) : null}
      {loadError ? (
        <Alert severity="warning" sx={{ mb: 2 }}>
          {loadError}
        </Alert>
      ) : null}
      {outline ? (
        <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 2 }}>
          Saved v{outline.version} · {outline.source} ·{" "}
          {outline.updatedAt ? new Date(outline.updatedAt).toLocaleString() : ""}
        </Typography>
      ) : null}

      {generating ? <LinearProgress sx={{ mb: 2 }} /> : null}

      {actionError ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {actionError}
        </Alert>
      ) : null}

      <TextField
        label="Extra context for AI (optional)"
        fullWidth
        multiline
        minRows={2}
        value={promptContext}
        onChange={(e) => setPromptContext(e.target.value)}
        sx={{ mb: 2 }}
        placeholder="e.g. focus on backend, 2 hours/day, interview in 8 weeks"
      />

      <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mb: 3 }}>
        <Button
          variant="contained"
          onClick={() => void handleGenerate()}
          disabled={generating || saving}
        >
          {generating ? "Generating…" : "Generate draft"}
        </Button>
        <Button
          variant="outlined"
          onClick={() => void handleSave()}
          disabled={saving || generating || sections.length === 0}
        >
          {saving ? "Saving…" : "Save outline"}
        </Button>
        <Button variant="text" onClick={addSection} disabled={generating}>
          Add section
        </Button>
      </Box>

      {sections.length === 0 && !loadingOutline ? (
        <Typography variant="body2" color="text.secondary">
          No outline yet. Generate a draft or add sections manually.
        </Typography>
      ) : null}

      {sections.map((sec, i) => (
        <Box
          key={i}
          sx={{
            mb: 2,
            p: 2,
            border: 1,
            borderColor: "divider",
            borderRadius: 1,
          }}
        >
          <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1, mb: 1 }}>
            <TextField
              label={`Section ${i + 1} title`}
              fullWidth
              size="small"
              value={sec.title}
              onChange={(e) => updateSection(i, { title: e.target.value })}
            />
            <Button size="small" color="error" onClick={() => removeSection(i)}>
              Remove
            </Button>
          </Box>
          <TextField
            label="Items (one per line)"
            fullWidth
            multiline
            minRows={4}
            value={sec.items.join("\n")}
            onChange={(e) => updateItemsText(i, e.target.value)}
          />
        </Box>
      ))}
    </Box>
  );
}
