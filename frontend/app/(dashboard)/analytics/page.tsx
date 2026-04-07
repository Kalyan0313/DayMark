"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Activity,
  BarChart3,
  CalendarRange,
  Filter,
  LineChart as LineChartIcon,
  Sparkles,
} from "lucide-react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import FormControl from "@mui/material/FormControl";
import InputAdornment from "@mui/material/InputAdornment";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import Skeleton from "@mui/material/Skeleton";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useAuth } from "@/contexts/auth-context";
import {
  addDaysToDateString,
  getDateStringInTimeZone,
} from "@/lib/date-utils";
import { getAnalyticsSummary, type AnalyticsSummary } from "@/lib/analytics-api";
import { listGoals } from "@/lib/goals-api";

function aggregateSeries(series: AnalyticsSummary["series"]) {
  if (!series.length) return null;
  let tasksDone = 0;
  let tasksTotal = 0;
  let wastedSum = 0;
  let wastedCount = 0;
  for (const row of series) {
    tasksDone += row.tasksDone;
    tasksTotal += row.tasksTotal;
    if (row.wastedMinutes != null) {
      wastedSum += row.wastedMinutes;
      wastedCount += 1;
    }
  }
  const days = series.length;
  return {
    tasksDone,
    tasksTotal,
    wastedSum,
    wastedCount,
    days,
    avgTasksPerDay: days ? tasksDone / days : 0,
    avgWasted: wastedCount ? wastedSum / wastedCount : null,
  };
}

export default function AnalyticsPage() {
  const theme = useTheme();
  const { user, isReady } = useAuth();
  const primary = theme.palette.primary.main;
  const secondary = theme.palette.secondary.main;
  const divider = theme.palette.divider;

  const [from, setFrom] = React.useState<string | null>(null);
  const [to, setTo] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!isReady) return;
    const t = getDateStringInTimeZone(new Date(), user?.timezone);
    setTo(t);
    setFrom(addDaysToDateString(t, -13));
  }, [isReady, user?.timezone]);

  const [goalId, setGoalId] = React.useState<string>("");
  const [goals, setGoals] = React.useState<{ id: string; title: string }[]>([]);
  const [summary, setSummary] = React.useState<AnalyticsSummary | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const g = await listGoals();
        if (!cancelled) {
          setGoals(g.map((x) => ({ id: x.id, title: x.title })));
        }
      } catch {
        /* ignore */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  React.useEffect(() => {
    if (!from || !to) return;
    let cancelled = false;
    (async () => {
      setError(null);
      setLoading(true);
      try {
        const s = await getAnalyticsSummary({
          from,
          to,
          goalId: goalId || undefined,
        });
        if (!cancelled) setSummary(s);
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Failed to load analytics");
          setSummary(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [from, to, goalId]);

  const todayStr = getDateStringInTimeZone(new Date(), user?.timezone);

  const applyPreset = React.useCallback(
    (daySpan: 7 | 14 | 30) => {
      const t = getDateStringInTimeZone(new Date(), user?.timezone);
      setTo(t);
      setFrom(addDaysToDateString(t, -(daySpan - 1)));
    },
    [user?.timezone]
  );

  const presetActive = React.useMemo(() => {
    if (!from || !to || to !== todayStr) return null;
    if (from === addDaysToDateString(to, -6)) return 7 as const;
    if (from === addDaysToDateString(to, -13)) return 14 as const;
    if (from === addDaysToDateString(to, -29)) return 30 as const;
    return null;
  }, [from, to, todayStr]);

  const chartData = React.useMemo(() => {
    if (!summary?.series.length) return [];
    return summary.series.map((row) => ({
      ...row,
      label: row.date.slice(5),
      wasted:
        row.wastedMinutes === null || row.wastedMinutes === undefined
          ? undefined
          : row.wastedMinutes,
    }));
  }, [summary]);

  const stats = React.useMemo(() => (summary ? aggregateSeries(summary.series) : null), [summary]);

  const chartMotion = { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 } };

  return (
    <>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
        <Card
          elevation={0}
          sx={{
            mb: 3,
            border: "1px solid rgba(255,255,255,0.1)",
            background:
              "linear-gradient(130deg, rgba(129,140,248,0.12) 0%, rgba(129,140,248,0.04) 45%, rgba(45,212,191,0.08) 100%)",
            overflow: "hidden",
          }}
        >
          <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
            <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ sm: "flex-start" }} spacing={2} sx={{ mb: 2 }}>
              <Box>
                <Typography variant="h5" component="h1" sx={{ fontWeight: 700, letterSpacing: "-0.03em", mb: 0.5 }}>
                  Analytics
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 520 }}>
                  Tasks and review data per day. Pick a range, optionally filter by goal, and scan trends below.
                </Typography>
              </Box>
              <Chip
                icon={<Activity size={14} />}
                label="Live range"
                size="small"
                sx={{ fontWeight: 600, borderColor: "rgba(255,255,255,0.12)" }}
                variant="outlined"
              />
            </Stack>

            <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 1 }}>
              Quick ranges (end date snaps to today)
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 2 }}>
              {([7, 14, 30] as const).map((d) => (
                <Chip
                  key={d}
                  label={`${d} days`}
                  onClick={() => applyPreset(d)}
                  color={presetActive === d ? "primary" : "default"}
                  variant={presetActive === d ? "filled" : "outlined"}
                  sx={{
                    fontWeight: 600,
                    borderColor: "rgba(255,255,255,0.14)",
                    transition: "transform 0.15s ease",
                    "&:hover": { transform: "translateY(-1px)" },
                  }}
                />
              ))}
            </Stack>

            <Stack
              direction={{ xs: "column", lg: "row" }}
              spacing={2}
              alignItems={{ lg: "flex-end" }}
              flexWrap="wrap"
              useFlexGap
            >
              <TextField
                label="From"
                type="date"
                size="small"
                InputLabelProps={{ shrink: true }}
                value={from ?? ""}
                onChange={(e) => setFrom(e.target.value)}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <CalendarRange size={16} style={{ opacity: 0.65 }} />
                      </InputAdornment>
                    ),
                  },
                }}
              />
              <TextField
                label="To"
                type="date"
                size="small"
                InputLabelProps={{ shrink: true }}
                value={to ?? ""}
                onChange={(e) => setTo(e.target.value)}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <CalendarRange size={16} style={{ opacity: 0.65 }} />
                      </InputAdornment>
                    ),
                  },
                }}
              />
              <Stack direction="row" spacing={1} alignItems="flex-end" sx={{ minWidth: { xs: "100%", sm: 280 } }}>
                <Box sx={{ pb: 1, opacity: 0.7, display: { xs: "none", sm: "block" } }} aria-hidden>
                  <Filter size={18} strokeWidth={2} />
                </Box>
                <FormControl size="small" fullWidth>
                  <InputLabel id="goal-filter">Goal filter</InputLabel>
                  <Select
                    labelId="goal-filter"
                    label="Goal filter"
                    value={goalId}
                    onChange={(e) => setGoalId(e.target.value as string)}
                  >
                    <MenuItem value="">All goals</MenuItem>
                    {goals.map((g) => (
                      <MenuItem key={g.id} value={g.id}>
                        {g.title}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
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

      {!from || !to ? (
        <Stack spacing={1}>
          <Skeleton variant="rounded" height={48} sx={{ borderRadius: 2, bgcolor: "rgba(255,255,255,0.06)" }} />
          <Skeleton variant="rounded" height={280} sx={{ borderRadius: 2, bgcolor: "rgba(255,255,255,0.06)" }} />
        </Stack>
      ) : loading ? (
        <Stack spacing={2}>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
            {[1, 2, 3, 4].map((k) => (
              <Skeleton
                key={k}
                variant="rounded"
                height={88}
                sx={{ flex: 1, borderRadius: 2, bgcolor: "rgba(255,255,255,0.06)" }}
              />
            ))}
          </Stack>
          <Skeleton variant="rounded" height={300} sx={{ borderRadius: 2, bgcolor: "rgba(255,255,255,0.06)" }} />
          <Skeleton variant="rounded" height={300} sx={{ borderRadius: 2, bgcolor: "rgba(255,255,255,0.06)" }} />
        </Stack>
      ) : !summary || chartData.length === 0 ? (
        <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}>
          <Card variant="outlined" sx={{ borderColor: "rgba(255,255,255,0.12)", borderStyle: "dashed" }}>
            <CardContent sx={{ py: 5, textAlign: "center" }}>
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
                  bgcolor: "rgba(129, 140, 248, 0.12)",
                  border: "1px solid rgba(129, 140, 248, 0.25)",
                }}
              >
                <BarChart3 size={28} strokeWidth={1.75} color="#a5b4fc" />
              </Box>
              <Typography variant="h6" sx={{ fontWeight: 650, mb: 1 }}>
                No data in this range
              </Typography>
              <Typography color="text.secondary" sx={{ mb: 2, maxWidth: 400, mx: "auto" }}>
                Try widening the dates, clearing the goal filter, or logging a few tasks and reviews first.
              </Typography>
              <Stack direction="row" spacing={1} justifyContent="center" flexWrap="wrap" useFlexGap>
                <Chip label="Try 30 days" onClick={() => applyPreset(30)} color="primary" variant="outlined" />
                <Chip label="All goals" onClick={() => setGoalId("")} variant="outlined" />
              </Stack>
            </CardContent>
          </Card>
        </motion.div>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div
            key={`${from}-${to}-${goalId}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <Stack spacing={2}>
              {stats ? (
                <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} flexWrap="wrap" useFlexGap>
                  {[
                    {
                      label: "Tasks done",
                      value: String(stats.tasksDone),
                      sub: `of ${stats.tasksTotal} tracked`,
                    },
                    {
                      label: "Avg / day",
                      value: stats.avgTasksPerDay.toFixed(1),
                      sub: "completed tasks",
                    },
                    {
                      label: "Days in view",
                      value: String(stats.days),
                      sub: "data points",
                    },
                    {
                      label: "Unplanned min",
                      value: stats.wastedCount ? String(Math.round(stats.wastedSum)) : "—",
                      sub:
                        stats.avgWasted != null
                          ? `~${Math.round(stats.avgWasted)} min/day w/ review`
                          : "no review data",
                    },
                  ].map((kpi, i) => (
                    <motion.div
                      key={kpi.label}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      style={{ flex: "1 1 160px", minWidth: 140 }}
                    >
                      <Card
                        variant="outlined"
                        sx={{
                          height: "100%",
                          borderColor: "rgba(255,255,255,0.1)",
                          background: "linear-gradient(180deg, rgba(255,255,255,0.04) 0%, transparent 100%)",
                          transition: "transform 0.2s ease, border-color 0.2s ease",
                          "&:hover": {
                            transform: "translateY(-2px)",
                            borderColor: "rgba(129, 140, 248, 0.35)",
                          },
                        }}
                      >
                        <CardContent sx={{ py: 2, "&:last-child": { pb: 2 } }}>
                          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                            {kpi.label}
                          </Typography>
                          <Typography variant="h5" sx={{ fontWeight: 750, letterSpacing: "-0.03em", my: 0.25 }}>
                            {kpi.value}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {kpi.sub}
                          </Typography>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </Stack>
              ) : null}

              <motion.div {...chartMotion} transition={{ duration: 0.3 }}>
                <Card
                  variant="outlined"
                  sx={{
                    borderColor: "rgba(255,255,255,0.1)",
                    transition: "box-shadow 0.2s ease",
                    "&:hover": { boxShadow: "0 12px 40px rgba(0,0,0,0.25)" },
                  }}
                >
                  <CardContent>
                    <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1.5 }}>
                      <LineChartIcon size={18} strokeWidth={2} style={{ opacity: 0.85 }} />
                      <Typography variant="subtitle2" fontWeight={650}>
                        Tasks completed per day
                      </Typography>
                    </Stack>
                    <ResponsiveContainer width="100%" height={280}>
                      <LineChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke={divider} />
                        <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Line
                          type="monotone"
                          dataKey="tasksDone"
                          name="Done"
                          stroke={primary}
                          strokeWidth={2}
                          dot={false}
                          animationDuration={600}
                        />
                        <Line
                          type="monotone"
                          dataKey="tasksTotal"
                          name="Total"
                          stroke={secondary}
                          strokeWidth={1}
                          dot={false}
                          animationDuration={600}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div {...chartMotion} transition={{ duration: 0.3, delay: 0.05 }}>
                <Card
                  variant="outlined"
                  sx={{
                    borderColor: "rgba(255,255,255,0.1)",
                    transition: "box-shadow 0.2s ease",
                    "&:hover": { boxShadow: "0 12px 40px rgba(0,0,0,0.25)" },
                  }}
                >
                  <CardContent>
                    <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1.5 }}>
                      <Sparkles size={18} strokeWidth={2} style={{ opacity: 0.85 }} />
                      <Typography variant="subtitle2" fontWeight={650}>
                        Unplanned / low-focus minutes (from day reviews)
                      </Typography>
                    </Stack>
                    <ResponsiveContainer width="100%" height={280}>
                      <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke={divider} />
                        <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar dataKey="wasted" name="Minutes" fill={primary} radius={[6, 6, 0, 0]} animationDuration={600} />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </motion.div>
            </Stack>
          </motion.div>
        </AnimatePresence>
      )}
    </>
  );
}
