"use client";

import * as React from "react";
import NextLink from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Plus,
  Trash2,
} from "lucide-react";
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
import Select from "@mui/material/Select";
import type { SelectChangeEvent } from "@mui/material/Select";
import Skeleton from "@mui/material/Skeleton";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useAuth } from "@/contexts/auth-context";
import { addDaysToDateString, getDateStringInTimeZone } from "@/lib/date-utils";
import { listGoals, type Goal } from "@/lib/goals-api";
import {
  createTask,
  deleteTask,
  listTasks,
  updateTask,
  type Task,
} from "@/lib/tasks-api";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const STATUSES = ["pending", "done", "skipped", "partial"] as const;

function formatDayHeading(isoDate: string): string {
  try {
    const [y, m, d] = isoDate.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString(undefined, {
      weekday: "long",
      month: "short",
      day: "numeric",
    });
  } catch {
    return isoDate;
  }
}

export default function DayPage() {
  const { user } = useAuth();
  const params = useParams();
  const router = useRouter();
  const raw = typeof params.date === "string" ? params.date : "";
  const date = DATE_RE.test(raw) ? raw : "";

  const [tasks, setTasks] = React.useState<Task[]>([]);
  const [goals, setGoals] = React.useState<Goal[]>([]);
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [open, setOpen] = React.useState(false);
  const [newTitle, setNewTitle] = React.useState("");
  const [newGoalId, setNewGoalId] = React.useState("");
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    if (!date) {
      const t = getDateStringInTimeZone(new Date(), user?.timezone);
      router.replace(`/day/${t}`);
    }
  }, [date, router, user?.timezone]);

  const load = React.useCallback(async () => {
    if (!date) return;
    setLoading(true);
    setError(null);
    try {
      const [t, g] = await Promise.all([listTasks(date), listGoals()]);
      setTasks(t);
      setGoals(g.filter((x) => x.status === "active"));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, [date]);

  React.useEffect(() => {
    if (!date) return;
    void load();
  }, [date, load]);

  async function handleCreate() {
    if (!date || !newTitle.trim()) {
      setError("Title is required");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await createTask({
        date,
        title: newTitle.trim(),
        ...(newGoalId ? { goalId: newGoalId } : {}),
      });
      setOpen(false);
      setNewTitle("");
      setNewGoalId("");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not add task");
    } finally {
      setSaving(false);
    }
  }

  async function changeStatus(task: Task, status: string) {
    setError(null);
    try {
      await updateTask(task.id, {
        status: status as "pending" | "done" | "skipped" | "partial",
      });
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Update failed");
    }
  }

  async function removeTask(task: Task) {
    setError(null);
    try {
      await deleteTask(task.id);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed");
    }
  }

  if (!date) {
    return null;
  }

  const prev = addDaysToDateString(date, -1);
  const next = addDaysToDateString(date, 1);
  const todayStr = getDateStringInTimeZone(new Date(), user?.timezone);
  const isToday = date === todayStr;
  const doneCount = tasks.filter((t) => t.status === "done").length;
  const pendingCount = tasks.filter((t) => t.status === "pending").length;

  return (
    <>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
        <Card
          elevation={0}
          sx={{
            mb: 3,
            border: "1px solid rgba(255,255,255,0.1)",
            background:
              "linear-gradient(125deg, rgba(129,140,248,0.12) 0%, rgba(45,212,191,0.06) 50%, transparent 100%)",
          }}
        >
          <CardContent sx={{ p: { xs: 2, md: 2.5 } }}>
            <Stack
              direction={{ xs: "column", md: "row" }}
              justifyContent="space-between"
              alignItems={{ md: "flex-start" }}
              spacing={2}
            >
              <Box>
                <Typography variant="h5" component="h1" sx={{ fontWeight: 700, letterSpacing: "-0.03em", mb: 0.5 }}>
                  {formatDayHeading(date)}
                </Typography>
                <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap" useFlexGap>
                  <Chip
                    icon={<CalendarDays size={14} />}
                    label={date}
                    size="small"
                    variant="outlined"
                    sx={{ fontWeight: 600 }}
                  />
                  {isToday ? (
                    <Chip label="Today" size="small" color="secondary" variant="outlined" sx={{ fontWeight: 600 }} />
                  ) : null}
                </Stack>
              </Box>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap alignItems="center">
                <Button
                  component={NextLink}
                  href={`/day/${prev}`}
                  size="small"
                  variant="outlined"
                  aria-label="Previous day"
                  startIcon={<ChevronLeft size={18} />}
                  sx={{ borderRadius: 999 }}
                >
                  Prev
                </Button>
                <Button
                  component={NextLink}
                  href={`/day/${todayStr}`}
                  size="small"
                  variant={isToday ? "contained" : "outlined"}
                  sx={{ borderRadius: 999 }}
                >
                  Jump to today
                </Button>
                <Button
                  component={NextLink}
                  href={`/day/${next}`}
                  size="small"
                  variant="outlined"
                  aria-label="Next day"
                  endIcon={<ChevronRight size={18} />}
                  sx={{ borderRadius: 999 }}
                >
                  Next
                </Button>
              </Stack>
            </Stack>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ mt: 2.5 }} flexWrap="wrap" useFlexGap>
              <Button variant="contained" onClick={() => setOpen(true)} startIcon={<Plus size={18} />} sx={{ borderRadius: 999 }}>
                Add task
              </Button>
              <Button component={NextLink} href={`/review/${date}`} variant="outlined" startIcon={<BookOpen size={18} />} sx={{ borderRadius: 999 }}>
                Day review
              </Button>
            </Stack>
          </CardContent>
        </Card>
      </motion.div>

      {!loading ? (
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 2 }}>
          <Chip label={`${tasks.length} tasks`} size="small" variant="outlined" sx={{ fontWeight: 600 }} />
          <Chip label={`${doneCount} done`} size="small" color="secondary" variant="outlined" sx={{ fontWeight: 600 }} />
          <Chip label={`${pendingCount} pending`} size="small" variant="outlined" sx={{ fontWeight: 600 }} />
        </Stack>
      ) : null}

      {error ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      ) : null}

      {loading ? (
        <Stack spacing={1.5}>
          {[1, 2, 3, 4].map((k) => (
            <Skeleton key={k} variant="rounded" height={72} sx={{ borderRadius: 2, bgcolor: "rgba(255,255,255,0.06)" }} />
          ))}
        </Stack>
      ) : tasks.length === 0 ? (
        <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}>
          <Card variant="outlined" sx={{ borderColor: "rgba(255,255,255,0.12)", borderStyle: "dashed" }}>
            <CardContent sx={{ py: 4, textAlign: "center" }}>
              <Box
                sx={{
                  mx: "auto",
                  mb: 2,
                  width: 52,
                  height: 52,
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  bgcolor: "rgba(129, 140, 248, 0.12)",
                  border: "1px solid rgba(129, 140, 248, 0.22)",
                }}
              >
                <ClipboardList size={26} strokeWidth={1.75} color="#a5b4fc" />
              </Box>
              <Typography variant="h6" sx={{ fontWeight: 650, mb: 1 }}>
                No tasks yet
              </Typography>
              <Typography color="text.secondary" sx={{ mb: 2, maxWidth: 380, mx: "auto" }}>
                Add what you want to move forward today — you can link a goal when you create the task.
              </Typography>
              <Button variant="contained" onClick={() => setOpen(true)} startIcon={<Plus size={18} />} sx={{ borderRadius: 999 }}>
                Add your first task
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      ) : (
        <Stack spacing={1.25}>
          <AnimatePresence initial={false}>
            {tasks.map((t, i) => (
              <motion.div
                key={t.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.22, delay: Math.min(i * 0.03, 0.2) }}
              >
                <Card
                  variant="outlined"
                  sx={{
                    borderColor: "rgba(255,255,255,0.1)",
                    bgcolor: "rgba(255,255,255,0.02)",
                    transition: "border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease",
                    "&:hover": {
                      borderColor: "rgba(129, 140, 248, 0.3)",
                      boxShadow: "0 8px 28px rgba(0,0,0,0.22)",
                      transform: "translateY(-1px)",
                    },
                  }}
                >
                  <CardContent sx={{ py: 2, "&:last-child": { pb: 2 } }}>
                    <Stack
                      direction={{ xs: "column", sm: "row" }}
                      spacing={2}
                      alignItems={{ sm: "center" }}
                      justifyContent="space-between"
                    >
                      <Typography variant="body1" sx={{ fontWeight: 650, flex: 1, minWidth: 0 }}>
                        {t.title}
                      </Typography>
                      <Stack direction="row" spacing={1} alignItems="center" sx={{ width: { xs: "100%", sm: "auto" } }}>
                        <Select
                          size="small"
                          value={t.status}
                          onChange={(e: SelectChangeEvent<string>) => void changeStatus(t, e.target.value)}
                          sx={{ minWidth: 140, borderRadius: 1 }}
                        >
                          {STATUSES.map((s) => (
                            <MenuItem key={s} value={s}>
                              {s}
                            </MenuItem>
                          ))}
                        </Select>
                        <Button
                          size="small"
                          color="error"
                          variant="outlined"
                          onClick={() => void removeTask(t)}
                          startIcon={<Trash2 size={16} />}
                          sx={{ borderRadius: 999 }}
                        >
                          Remove
                        </Button>
                      </Stack>
                    </Stack>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </Stack>
      )}

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        fullWidth
        maxWidth="sm"
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle sx={{ pb: 1 }}>Add task</DialogTitle>
        <DialogContent
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 2,
            pt: "12px !important",
            pb: 1,
          }}
        >
          <TextField
            label="Title"
            required
            fullWidth
            autoFocus
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
          />
          <TextField
            select
            label="Goal (optional)"
            fullWidth
            value={newGoalId}
            onChange={(e) => setNewGoalId(e.target.value)}
            SelectProps={{ displayEmpty: true }}
          >
            <MenuItem value="">None</MenuItem>
            {goals.map((g) => (
              <MenuItem key={g.id} value={g.id}>
                {g.title}
              </MenuItem>
            ))}
          </TextField>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5, pt: 1, gap: 1 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={() => void handleCreate()} disabled={saving} variant="contained">
            {saving ? "Adding…" : "Add"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
