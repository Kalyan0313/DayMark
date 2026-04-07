"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ArrowLeft, CalendarDays, Flag, Save, Trash2 } from "lucide-react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import Divider from "@mui/material/Divider";
import LinearProgress from "@mui/material/LinearProgress";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { GoalOutlineEditor } from "@/components/GoalOutlineEditor";
import {
  deleteGoal,
  getGoal,
  updateGoal,
  type Goal,
} from "@/lib/goals-api";

function timelinePercent(start?: string, target?: string): number | null {
  if (!start || !target) return null;
  const s = new Date(`${start}T12:00:00`).getTime();
  const t = new Date(`${target}T12:00:00`).getTime();
  if (Number.isNaN(s) || Number.isNaN(t) || t <= s) return null;
  const p = ((Date.now() - s) / (t - s)) * 100;
  return Math.max(0, Math.min(100, p));
}

export default function GoalDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = typeof params.id === "string" ? params.id : "";

  const [goal, setGoal] = React.useState<Goal | null>(null);
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [status, setStatus] = React.useState<"active" | "archived">("active");
  const [startDate, setStartDate] = React.useState("");
  const [targetDate, setTargetDate] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [confirmDelete, setConfirmDelete] = React.useState(false);
  const dirty =
    goal !== null &&
    (title !== goal.title ||
      description !== (goal.description ?? "") ||
      status !== ((goal.status as "active" | "archived") ?? "active") ||
      startDate !== (goal.startDate ?? "") ||
      targetDate !== (goal.targetDate ?? ""));
  const progress = timelinePercent(startDate || undefined, targetDate || undefined);

  React.useEffect(() => {
    if (!id) return;
    let cancelled = false;
    (async () => {
      setError(null);
      try {
        const g = await getGoal(id);
        if (cancelled) return;
        setGoal(g);
        setTitle(g.title);
        setDescription(g.description ?? "");
        setStatus((g.status as "active" | "archived") ?? "active");
        setStartDate(g.startDate ?? "");
        setTargetDate(g.targetDate ?? "");
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Failed to load goal");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  async function handleSave() {
    if (!id || !title.trim()) {
      setError("Title is required");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const updated = await updateGoal(id, {
        title: title.trim(),
        description: description.trim() || null,
        status,
        startDate: startDate || null,
        targetDate: targetDate || null,
      });
      setGoal(updated);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!id) return;
    setSaving(true);
    setError(null);
    try {
      await deleteGoal(id);
      router.replace("/goals");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed");
    } finally {
      setSaving(false);
      setConfirmDelete(false);
    }
  }

  if (loading) {
    return <Typography color="text.secondary">Loading goal…</Typography>;
  }

  if (!goal && error) {
    return <Alert severity="error">{error}</Alert>;
  }

  if (!goal) {
    return null;
  }

  return (
    <>
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
        <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ sm: "center" }} sx={{ mb: 2.5 }} spacing={1.5}>
          <Box>
            <Button
              size="small"
              onClick={() => router.push("/goals")}
              startIcon={<ArrowLeft size={16} />}
              sx={{ px: 0.5, mb: 0.75, color: "text.secondary" }}
            >
              Back to goals
            </Button>
            <Typography variant="h5" component="h1" sx={{ fontWeight: 700, letterSpacing: "-0.02em" }}>
              {goal.title}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Update details, dates, and status. Changes save to this goal instantly.
            </Typography>
          </Box>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Chip
              icon={<Flag size={14} />}
              label={status === "archived" ? "Archived" : "Active"}
              color={status === "archived" ? "default" : "primary"}
              variant={status === "archived" ? "outlined" : "filled"}
            />
            <Chip
              icon={<CalendarDays size={14} />}
              label={[startDate, targetDate].filter(Boolean).join(" -> ") || "No timeline set"}
              variant="outlined"
            />
          </Stack>
        </Stack>
      </motion.div>
      {error ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      ) : null}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.05 }}>
        <Card elevation={0} sx={{ maxWidth: 760 }}>
          <CardContent sx={{ display: "flex", flexDirection: "column", gap: 2.25 }}>
            {progress !== null ? (
              <Box>
                <LinearProgress
                  variant="determinate"
                  value={progress}
                  sx={{
                    height: 7,
                    borderRadius: 999,
                    bgcolor: "rgba(255,255,255,0.08)",
                    "& .MuiLinearProgress-bar": {
                      borderRadius: 999,
                      background: "linear-gradient(90deg, #6366f1 0%, #818cf8 55%, #2dd4bf 100%)",
                    },
                  }}
                />
                <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: "block" }}>
                  {progress >= 100 ? "Timeline completed" : `${Math.round(progress)}% through goal timeline`}
                </Typography>
              </Box>
            ) : null}
            <TextField
              label="Title"
              required
              fullWidth
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <TextField
              label="Description"
              fullWidth
              multiline
              minRows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
              <TextField
                select
                label="Status"
                fullWidth
                value={status}
                onChange={(e) => setStatus(e.target.value as "active" | "archived")}
              >
                <MenuItem value="active">Active</MenuItem>
                <MenuItem value="archived">Archived</MenuItem>
              </TextField>
              <TextField
                label="Start date"
                type="date"
                fullWidth
                InputLabelProps={{ shrink: true }}
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
              <TextField
                label="Target date"
                type="date"
                fullWidth
                InputLabelProps={{ shrink: true }}
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
              />
            </Stack>
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", justifyContent: "space-between" }}>
              <Typography variant="caption" color={dirty ? "primary.light" : "text.secondary"} sx={{ alignSelf: "center" }}>
                {dirty ? "Unsaved changes" : "All changes saved"}
              </Typography>
              <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                <Button
                  variant="contained"
                  onClick={() => void handleSave()}
                  disabled={saving || !dirty}
                  startIcon={<Save size={16} />}
                >
                  {saving ? "Saving…" : "Save"}
                </Button>
                <Button
                  color="error"
                  onClick={() => setConfirmDelete(true)}
                  disabled={saving}
                  startIcon={<Trash2 size={16} />}
                >
                  Delete
                </Button>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </motion.div>

      <Divider sx={{ my: 4 }} />
      <GoalOutlineEditor goalId={id} />

      <Dialog open={confirmDelete} onClose={() => setConfirmDelete(false)}>
        <DialogTitle>Delete this goal?</DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            This cannot be undone. Tasks linked to this goal may keep their link.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDelete(false)}>Cancel</Button>
          <Button color="error" onClick={() => void handleDelete()} disabled={saving}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
