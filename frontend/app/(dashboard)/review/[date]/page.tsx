"use client";

import * as React from "react";
import NextLink from "next/link";
import { useParams, useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  BookMarked,
  CalendarDays,
  CheckSquare,
  ClipboardList,
  Heart,
  PenLine,
  Save,
  Timer,
} from "lucide-react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Checkbox from "@mui/material/Checkbox";
import Chip from "@mui/material/Chip";
import FormControl from "@mui/material/FormControl";
import FormControlLabel from "@mui/material/FormControlLabel";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import Skeleton from "@mui/material/Skeleton";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useAuth } from "@/contexts/auth-context";
import { addDaysToDateString, getDateStringInTimeZone } from "@/lib/date-utils";
import { getDayReview, upsertDayReview } from "@/lib/reviews-api";
import { listTasks, type Task } from "@/lib/tasks-api";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function formatReviewHeading(isoDate: string): string {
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

function reviewSnapshot(selected: Set<string>, wasted: string, reflection: string, mood: string) {
  return JSON.stringify({
    s: [...selected].sort().join(","),
    w: wasted,
    r: reflection,
    m: mood,
  });
}

export default function ReviewDayPage() {
  const { user } = useAuth();
  const params = useParams();
  const router = useRouter();
  const raw = typeof params.date === "string" ? params.date : "";
  const date = DATE_RE.test(raw) ? raw : "";

  const [tasks, setTasks] = React.useState<Task[]>([]);
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  const [wasted, setWasted] = React.useState<string>("");
  const [reflection, setReflection] = React.useState("");
  const [mood, setMood] = React.useState<string>("");
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [baseline, setBaseline] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!date) {
      const t = getDateStringInTimeZone(new Date(), user?.timezone);
      router.replace(`/review/${t}`);
    }
  }, [date, router, user?.timezone]);

  const load = React.useCallback(async () => {
    if (!date) return;
    setLoading(true);
    setError(null);
    try {
      const [t, r] = await Promise.all([listTasks(date), getDayReview(date)]);
      setTasks(t);
      let nextSelected: Set<string>;
      let w = "";
      let refStr = "";
      let moodStr = "";
      if (r) {
        nextSelected = new Set(r.completedTaskIds);
        w =
          r.wastedTimeMinutes !== undefined && r.wastedTimeMinutes !== null
            ? String(r.wastedTimeMinutes)
            : "";
        refStr = r.reflection ?? "";
        moodStr = r.mood !== undefined && r.mood !== null ? String(r.mood) : "";
      } else {
        nextSelected = new Set(t.filter((x) => x.status === "done").map((x) => x.id));
      }
      setSelected(nextSelected);
      setWasted(w);
      setReflection(refStr);
      setMood(moodStr);
      setBaseline(reviewSnapshot(nextSelected, w, refStr, moodStr));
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

  const dirty =
    baseline !== null && reviewSnapshot(selected, wasted, reflection, mood) !== baseline;

  function toggleTask(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function handleSave() {
    if (!date) return;
    setSaving(true);
    setError(null);
    try {
      const wastedNum = wasted.trim() === "" ? null : Number.parseInt(wasted, 10);
      if (wasted.trim() !== "" && Number.isNaN(wastedNum)) {
        setError("Minutes must be a number");
        setSaving(false);
        return;
      }
      const moodNum = mood === "" ? null : Number.parseInt(mood, 10);
      if (mood !== "" && Number.isNaN(moodNum)) {
        setError("Mood must be 1–5");
        setSaving(false);
        return;
      }
      await upsertDayReview({
        date,
        completedTaskIds: Array.from(selected),
        wastedTimeMinutes: wastedNum,
        reflection: reflection.trim() === "" ? null : reflection.trim(),
        mood: moodNum,
      });
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  if (!date) {
    return null;
  }

  const prev = addDaysToDateString(date, -1);
  const next = addDaysToDateString(date, 1);
  const todayStr = getDateStringInTimeZone(new Date(), user?.timezone);
  const isToday = date === todayStr;
  const completedCount = selected.size;

  return (
    <>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
        <Card
          elevation={0}
          sx={{
            mb: 3,
            border: "1px solid rgba(255,255,255,0.1)",
            background:
              "linear-gradient(125deg, rgba(45,212,191,0.1) 0%, rgba(129,140,248,0.08) 55%, transparent 100%)",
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
                  Day review
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1.25, maxWidth: 560 }}>
                  {formatReviewHeading(date)} — mark what you finished, note unplanned time with curiosity, and capture a
                  short reflection.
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
                  {!loading ? (
                    <Chip
                      icon={<CheckSquare size={14} />}
                      label={`${completedCount} marked complete`}
                      size="small"
                      variant="outlined"
                      sx={{ fontWeight: 600 }}
                    />
                  ) : null}
                </Stack>
              </Box>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                <Button component={NextLink} href={`/review/${prev}`} size="small" variant="outlined" sx={{ borderRadius: 999 }}>
                  ‹ Prev
                </Button>
                <Button
                  component={NextLink}
                  href={`/review/${todayStr}`}
                  size="small"
                  variant={isToday ? "contained" : "outlined"}
                  sx={{ borderRadius: 999 }}
                >
                  Today
                </Button>
                <Button component={NextLink} href={`/review/${next}`} size="small" variant="outlined" sx={{ borderRadius: 999 }}>
                  Next ›
                </Button>
                <Button component={NextLink} href={`/day/${date}`} size="small" variant="outlined" startIcon={<ClipboardList size={18} />} sx={{ borderRadius: 999 }}>
                  Tasks
                </Button>
              </Stack>
            </Stack>
          </CardContent>
        </Card>
      </motion.div>

      {error ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      ) : null}

      {loading ? (
        <Stack spacing={2}>
          <Skeleton variant="rounded" height={120} sx={{ borderRadius: 2, bgcolor: "rgba(255,255,255,0.06)" }} />
          <Skeleton variant="rounded" height={88} sx={{ borderRadius: 2, bgcolor: "rgba(255,255,255,0.06)" }} />
          <Skeleton variant="rounded" height={140} sx={{ borderRadius: 2, bgcolor: "rgba(255,255,255,0.06)" }} />
        </Stack>
      ) : (
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.05 }}>
          <Card
            elevation={0}
            sx={{
              maxWidth: 640,
              border: "1px solid rgba(255,255,255,0.1)",
              background: "linear-gradient(180deg, rgba(255,255,255,0.04) 0%, transparent 55%)",
            }}
          >
            <CardContent sx={{ display: "flex", flexDirection: "column", gap: 2.5, p: { xs: 2.5, sm: 3 } }}>
              <Stack direction="row" alignItems="center" spacing={1}>
                <BookMarked size={20} strokeWidth={2} style={{ opacity: 0.9 }} />
                <Typography variant="subtitle1" fontWeight={650}>
                  Completed tasks
                </Typography>
              </Stack>
              {tasks.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No tasks for this day. Add tasks from the day view first.
                </Typography>
              ) : (
                <Stack spacing={1}>
                  {tasks.map((t, i) => (
                    <motion.div
                      key={t.id}
                      initial={{ opacity: 0, x: 8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: Math.min(i * 0.04, 0.25) }}
                    >
                      <Box
                        sx={{
                          p: 1.5,
                          borderRadius: 2,
                          border: "1px solid rgba(255,255,255,0.1)",
                          bgcolor: selected.has(t.id) ? "rgba(45, 212, 191, 0.08)" : "rgba(255,255,255,0.02)",
                          transition: "background-color 0.15s ease, border-color 0.15s ease, transform 0.15s ease",
                          "&:hover": {
                            borderColor: "rgba(129, 140, 248, 0.35)",
                            transform: "translateX(2px)",
                          },
                        }}
                      >
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={selected.has(t.id)}
                              onChange={() => toggleTask(t.id)}
                              color="secondary"
                            />
                          }
                          label={t.title}
                          sx={{ m: 0, width: "100%", "& .MuiFormControlLabel-label": { fontWeight: 600 } }}
                        />
                      </Box>
                    </motion.div>
                  ))}
                </Stack>
              )}

              <Stack direction="row" alignItems="center" spacing={1} sx={{ pt: 0.5 }}>
                <Timer size={20} strokeWidth={2} style={{ opacity: 0.9 }} />
                <Typography variant="subtitle1" fontWeight={650}>
                  Awareness
                </Typography>
              </Stack>
              <TextField
                label="Unplanned / low-focus time (minutes)"
                type="number"
                fullWidth
                inputProps={{ min: 0 }}
                value={wasted}
                onChange={(e) => setWasted(e.target.value)}
                helperText="Optional — for weekly patterns, not to judge yourself."
              />

              <Stack direction="row" alignItems="center" spacing={1}>
                <PenLine size={20} strokeWidth={2} style={{ opacity: 0.9 }} />
                <Typography variant="subtitle1" fontWeight={650}>
                  Reflection
                </Typography>
              </Stack>
              <TextField
                label="Notes"
                fullWidth
                multiline
                minRows={3}
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
                placeholder="What worked? What will you try tomorrow?"
              />

              <Stack direction="row" alignItems="center" spacing={1}>
                <Heart size={20} strokeWidth={2} style={{ opacity: 0.9 }} />
                <Typography variant="subtitle1" fontWeight={650}>
                  Mood (optional)
                </Typography>
              </Stack>
              <FormControl fullWidth>
                <InputLabel id="mood-label">1 = low · 5 = great</InputLabel>
                <Select
                  labelId="mood-label"
                  label="1 = low · 5 = great"
                  value={mood}
                  onChange={(e) => setMood(e.target.value)}
                >
                  <MenuItem value="">
                    <em>Not set</em>
                  </MenuItem>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <MenuItem key={n} value={String(n)}>
                      {n}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <Box
                sx={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 1,
                  alignItems: "center",
                  justifyContent: "space-between",
                  pt: 1,
                }}
              >
                <Typography variant="caption" color={dirty ? "primary.light" : "text.secondary"}>
                  {dirty ? "Unsaved changes" : "All changes saved"}
                </Typography>
                <Button
                  variant="contained"
                  onClick={() => void handleSave()}
                  disabled={saving || !dirty}
                  startIcon={<Save size={18} />}
                  sx={{ borderRadius: 999, px: 2.5 }}
                >
                  {saving ? "Saving…" : "Save review"}
                </Button>
              </Box>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </>
  );
}
