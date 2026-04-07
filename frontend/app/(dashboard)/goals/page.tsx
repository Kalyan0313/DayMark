"use client";

import * as React from "react";
import NextLink from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { ChevronRight, Plus, Search, Sparkles, Target } from "lucide-react";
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
import InputAdornment from "@mui/material/InputAdornment";
import LinearProgress from "@mui/material/LinearProgress";
import Skeleton from "@mui/material/Skeleton";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { createGoal, listGoals, type Goal } from "@/lib/goals-api";

function timelinePercent(start?: string, target?: string): number | null {
  if (!start || !target) return null;
  const s = new Date(start + "T12:00:00").getTime();
  const t = new Date(target + "T12:00:00").getTime();
  const now = Date.now();
  if (Number.isNaN(s) || Number.isNaN(t) || t <= s) return null;
  const p = (now - s) / (t - s);
  return Math.max(0, Math.min(100, p * 100));
}

export default function GoalsPage() {
  const [goals, setGoals] = React.useState<Goal[]>([]);
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [open, setOpen] = React.useState(false);
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [startDate, setStartDate] = React.useState("");
  const [targetDate, setTargetDate] = React.useState("");
  const [saving, setSaving] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<"all" | "active" | "archived">("all");

  const load = React.useCallback(async () => {
    setError(null);
    try {
      const data = await listGoals();
      setGoals(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load goals");
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void load();
  }, [load]);

  const filteredGoals = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return goals.filter((g) => {
      if (statusFilter === "active" && g.status === "archived") return false;
      if (statusFilter === "archived" && g.status !== "archived") return false;
      if (q && !g.title.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [goals, query, statusFilter]);

  const counts = React.useMemo(() => {
    const active = goals.filter((g) => g.status !== "archived").length;
    const archived = goals.filter((g) => g.status === "archived").length;
    return { active, archived, total: goals.length };
  }, [goals]);

  async function handleCreate() {
    if (!title.trim()) {
      setError("Title is required");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await createGoal({
        title: title.trim(),
        description: description.trim() || undefined,
        startDate: startDate || undefined,
        targetDate: targetDate || undefined,
      });
      setOpen(false);
      setTitle("");
      setDescription("");
      setStartDate("");
      setTargetDate("");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not create goal");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            alignItems: { xs: "stretch", sm: "flex-start" },
            justifyContent: "space-between",
            gap: 2,
            mb: 3,
          }}
        >
          <Box>
            <Typography variant="h5" component="h1" sx={{ fontWeight: 700, letterSpacing: "-0.03em", mb: 0.5 }}>
              Goals
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 420 }}>
              Filter, search, and open a goal — timeline shows how far you are between start and target dates.
            </Typography>
          </Box>
          <Button
            variant="contained"
            onClick={() => setOpen(true)}
            startIcon={<Plus size={18} strokeWidth={2.5} />}
            sx={{ alignSelf: { xs: "stretch", sm: "center" }, py: 1.1, borderRadius: 999, px: 2.5 }}
          >
            New goal
          </Button>
        </Box>
      </motion.div>

      {error ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      ) : null}

      {!loading && goals.length > 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.05 }}
        >
          <Stack direction={{ xs: "column", md: "row" }} spacing={2} sx={{ mb: 2.5 }} alignItems={{ md: "center" }}>
            <TextField
              size="small"
              placeholder="Search goals…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              fullWidth
              sx={{ maxWidth: { md: 320 } }}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search size={18} strokeWidth={2} style={{ opacity: 0.6 }} />
                    </InputAdornment>
                  ),
                },
              }}
            />
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              {(
                [
                  ["all", "All", counts.total],
                  ["active", "Active", counts.active],
                  ["archived", "Archived", counts.archived],
                ] as const
              ).map(([key, label, n]) => (
                <Chip
                  key={key}
                  label={`${label} (${n})`}
                  onClick={() => setStatusFilter(key)}
                  color={statusFilter === key ? "primary" : "default"}
                  variant={statusFilter === key ? "filled" : "outlined"}
                  sx={{
                    borderColor: "rgba(255,255,255,0.14)",
                    fontWeight: 600,
                    transition: "transform 0.15s ease, box-shadow 0.15s ease",
                    "&:hover": { transform: "translateY(-1px)" },
                  }}
                />
              ))}
            </Stack>
          </Stack>
        </motion.div>
      ) : null}

      {loading ? (
        <Stack spacing={1.5}>
          {[1, 2, 3].map((i) => (
            <Skeleton
              key={i}
              variant="rounded"
              height={88}
              sx={{ borderRadius: 2, bgcolor: "rgba(255,255,255,0.06)" }}
            />
          ))}
        </Stack>
      ) : goals.length === 0 ? (
        <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.35 }}>
          <Card
            variant="outlined"
            sx={{
              borderColor: "rgba(255,255,255,0.12)",
              background:
                "linear-gradient(145deg, rgba(129, 140, 248, 0.08) 0%, rgba(45, 212, 191, 0.04) 50%, transparent 100%)",
              overflow: "hidden",
            }}
          >
            <CardContent sx={{ py: 4, px: 3, textAlign: "center" }}>
              <Box
                sx={{
                  mx: "auto",
                  mb: 2,
                  width: 56,
                  height: 56,
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  bgcolor: "rgba(129, 140, 248, 0.15)",
                  border: "1px solid rgba(129, 140, 248, 0.25)",
                }}
              >
                <Sparkles size={28} strokeWidth={1.75} color="#a5b4fc" />
              </Box>
              <Typography variant="h6" sx={{ fontWeight: 650, mb: 1 }}>
                Your first goal
              </Typography>
              <Typography color="text.secondary" sx={{ mb: 3, maxWidth: 360, mx: "auto" }}>
                Goals anchor your day view and reviews. Add one with a target date to see progress on this list.
              </Typography>
              <Button variant="contained" size="large" onClick={() => setOpen(true)} startIcon={<Plus size={18} />}>
                Create a goal
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      ) : filteredGoals.length === 0 ? (
        <Card variant="outlined" sx={{ borderColor: "rgba(255,255,255,0.1)", borderStyle: "dashed" }}>
          <CardContent sx={{ py: 4, textAlign: "center" }}>
            <Typography color="text.secondary" sx={{ mb: 1 }}>
              No goals match your filters.
            </Typography>
            <Button size="small" onClick={() => { setQuery(""); setStatusFilter("all"); }}>
              Clear search & filters
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Stack component="ul" spacing={1.5} sx={{ listStyle: "none", m: 0, p: 0 }}>
          <AnimatePresence mode="popLayout">
            {filteredGoals.map((g, index) => {
              const archived = g.status === "archived";
              const pct = archived ? null : timelinePercent(g.startDate, g.targetDate);
              const dateLine = [g.startDate, g.targetDate].filter(Boolean).join(" → ");

              return (
                <Box key={g.id} component="li">
                  <motion.div
                    layout
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.28, delay: index * 0.04, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <Box
                      component={NextLink}
                      href={`/goals/${g.id}`}
                      sx={{
                        display: "block",
                        textDecoration: "none",
                        color: "inherit",
                        borderRadius: 2,
                        border: "1px solid rgba(255,255,255,0.1)",
                        bgcolor: archived ? "rgba(255,255,255,0.02)" : "rgba(255,255,255,0.03)",
                        backgroundImage: archived
                          ? undefined
                          : "linear-gradient(120deg, rgba(129, 140, 248, 0.06) 0%, transparent 55%)",
                        p: 2,
                        position: "relative",
                        overflow: "hidden",
                        transition:
                          "transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease, background-color 0.2s ease",
                        "&:hover": {
                          transform: "translateY(-3px)",
                          boxShadow: "0 12px 40px rgba(0,0,0,0.35)",
                          borderColor: "rgba(129, 140, 248, 0.35)",
                          bgcolor: archived ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.05)",
                          "& .goal-chevron": { opacity: 1, transform: "translateX(0)" },
                        },
                        "&:focus-visible": {
                          outline: "2px solid",
                          outlineColor: "primary.main",
                          outlineOffset: 2,
                        },
                      }}
                    >
                      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2 }}>
                        <Box
                          sx={{
                            mt: 0.25,
                            width: 40,
                            height: 40,
                            borderRadius: 2,
                            flexShrink: 0,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            bgcolor: archived ? "rgba(255,255,255,0.06)" : "rgba(129, 140, 248, 0.12)",
                            border: "1px solid rgba(255,255,255,0.08)",
                          }}
                        >
                          <Target size={20} strokeWidth={2} style={{ opacity: archived ? 0.5 : 0.95 }} />
                        </Box>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography
                            variant="subtitle1"
                            sx={{
                              fontWeight: 650,
                              letterSpacing: "-0.02em",
                              mb: 0.5,
                              pr: 4,
                            }}
                          >
                            {g.title}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: pct != null ? 1 : 0 }}>
                            {archived ? "Archived" : dateLine || "No dates set — add them on the goal page"}
                          </Typography>
                          {pct != null ? (
                            <Box>
                              <LinearProgress
                                variant="determinate"
                                value={pct}
                                sx={{
                                  height: 6,
                                  borderRadius: 999,
                                  bgcolor: "rgba(255,255,255,0.08)",
                                  "& .MuiLinearProgress-bar": {
                                    borderRadius: 999,
                                    background:
                                      "linear-gradient(90deg, #6366f1 0%, #818cf8 50%, #2dd4bf 100%)",
                                  },
                                }}
                              />
                              <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: "block" }}>
                                {pct >= 100 ? "Target window passed" : `${Math.round(pct)}% through your timeline`}
                              </Typography>
                            </Box>
                          ) : null}
                        </Box>
                        <ChevronRight
                          className="goal-chevron"
                          size={22}
                          strokeWidth={2}
                          style={{
                            position: "absolute",
                            right: 16,
                            top: "50%",
                            marginTop: -11,
                            opacity: 0.35,
                            transform: "translateX(-4px)",
                            transition: "opacity 0.2s ease, transform 0.2s ease",
                          }}
                        />
                      </Box>
                    </Box>
                  </motion.div>
                </Box>
              );
            })}
          </AnimatePresence>
        </Stack>
      )}

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm" PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle sx={{ pb: 1 }}>New goal</DialogTitle>
        <DialogContent
          sx={{
            display: "grid",
            gridTemplateColumns: "1fr",
            gap: 2,
            pt: "12px !important",
          }}
        >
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
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
              gap: 2,
            }}
          >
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
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5, pt: 1 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={() => void handleCreate()} disabled={saving} variant="contained">
            {saving ? "Saving…" : "Create"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
