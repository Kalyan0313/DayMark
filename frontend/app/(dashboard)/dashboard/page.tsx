"use client";

import * as React from "react";
import NextLink from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  ListTodo,
  Sparkles,
  Target,
} from "lucide-react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import LinearProgress from "@mui/material/LinearProgress";
import Skeleton from "@mui/material/Skeleton";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { Goal } from "@/lib/goals-api";
import type { Task } from "@/lib/tasks-api";
import { DailyQuoteCard } from "@/components/DailyQuoteCard";
import { DashboardInsightCards } from "@/components/DashboardInsightCards";
import { useAuth } from "@/contexts/auth-context";
import { addDaysToDateString, getDateStringInTimeZone } from "@/lib/date-utils";
import { getWorkspaceInsights, type GoalTaskStat } from "@/lib/insights-api";
import { listGoals } from "@/lib/goals-api";
import { listTasks } from "@/lib/tasks-api";

function formatTodayLabel(isoDate: string): string {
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

export default function DashboardPage() {
  const { user } = useAuth();
  const today = getDateStringInTimeZone(new Date(), user?.timezone);
  const [goals, setGoals] = React.useState<Goal[]>([]);
  const [tasks, setTasks] = React.useState<Task[]>([]);
  const [activeGoals, setActiveGoals] = React.useState<number | null>(null);
  const [tasksToday, setTasksToday] = React.useState<number | null>(null);
  const [doneToday, setDoneToday] = React.useState<number | null>(null);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [goalStats, setGoalStats] = React.useState<GoalTaskStat[] | null>(null);
  const [weekTasksByDate, setWeekTasksByDate] = React.useState<Record<string, Task[]>>({});

  const completion =
    tasksToday && tasksToday > 0 && doneToday !== null
      ? Math.round((doneToday / tasksToday) * 100)
      : null;

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoadError(null);
      setLoading(true);
      try {
        const weekDates = Array.from({ length: 7 }, (_, i) => addDaysToDateString(today, i));
        const results = await Promise.all([
          listGoals(),
          listTasks(today),
          getWorkspaceInsights().catch(() => null),
          ...weekDates.map((d) => listTasks(d)),
        ]);
        if (cancelled) return;
        const goalsRes = results[0] as Awaited<ReturnType<typeof listGoals>>;
        const tasksRes = results[1] as Task[];
        const insightRes = results[2] as { goalStats: GoalTaskStat[] } | null;
        const weekTaskLists = results.slice(3) as Task[][];
        setGoals(goalsRes);
        setTasks(tasksRes);
        setGoalStats(insightRes?.goalStats ?? null);
        const byDate: Record<string, Task[]> = {};
        weekDates.forEach((d, i) => {
          byDate[d] = weekTaskLists[i] ?? [];
        });
        setWeekTasksByDate(byDate);
        setActiveGoals(goalsRes.filter((g) => g.status === "active").length);
        setTasksToday(tasksRes.length);
        setDoneToday(tasksRes.filter((t) => t.status === "done").length);
      } catch (e) {
        if (!cancelled) {
          setLoadError(e instanceof Error ? e.message : "Could not load summary");
          setActiveGoals(null);
          setTasksToday(null);
          setDoneToday(null);
          setGoals([]);
          setTasks([]);
          setGoalStats(null);
          setWeekTasksByDate({});
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [today]);

  const completionLabel =
    completion === null ? (tasksToday === 0 ? "Add tasks to track" : "No tasks completed yet") : `${completion}% complete`;
  const activeGoalRows = goals.filter((g) => g.status === "active");
  const focusGoal = activeGoalRows[0] ?? null;
  const pendingTasks = tasks.filter((t) => t.status === "pending").length;
  const recentTasks = tasks.slice(0, 5);

  const kpiItems = [
    {
      key: "goals",
      label: "Active goals",
      value: activeGoals,
      icon: Target,
      hint: "Across your workspace",
    },
    {
      key: "total",
      label: "Tasks today",
      value: tasksToday,
      icon: ListTodo,
      hint: "Scheduled for this date",
    },
    {
      key: "done",
      label: "Done today",
      value: doneToday,
      icon: CheckCircle2,
      hint: "Marked complete",
    },
  ] as const;

  return (
    <>
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
        <Card
          elevation={0}
          sx={{
            mb: 3,
            border: "1px solid rgba(255,255,255,0.1)",
            background:
              "linear-gradient(130deg, rgba(129,140,248,0.14) 0%, rgba(129,140,248,0.04) 45%, rgba(45,212,191,0.08) 100%)",
            overflow: "hidden",
          }}
        >
          <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={2}
              justifyContent="space-between"
              alignItems={{ xs: "flex-start", sm: "center" }}
              sx={{ mb: 1 }}
            >
              <Box>
                <Typography variant="h5" component="h1" sx={{ fontWeight: 700, letterSpacing: "-0.03em", mb: 0.5 }}>
                  Dashboard
                </Typography>
                <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap" useFlexGap>
                  <Chip
                    icon={<CalendarDays size={14} />}
                    label={formatTodayLabel(today)}
                    size="small"
                    variant="outlined"
                    sx={{ fontWeight: 600, borderColor: "rgba(255,255,255,0.14)" }}
                  />
                  <Typography variant="caption" color="text.secondary">
                    {today}
                  </Typography>
                </Stack>
              </Box>
              <Chip
                label={loading ? "…" : completion === null ? "Start your day" : `${completion}% complete`}
                color={completion !== null && completion >= 70 ? "secondary" : "default"}
                variant="outlined"
                sx={{ fontWeight: 600 }}
              />
            </Stack>
            <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 520 }}>
              Your day at a glance — tap a card below to jump in. The quote stays the same all day and refreshes
              tomorrow.
            </Typography>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.05 }}>
        <DailyQuoteCard />
      </motion.div>

      {loadError ? (
        <Alert severity="error" sx={{ mb: 2, mt: 2 }}>
          {loadError}
        </Alert>
      ) : null}

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "repeat(3, minmax(0, 1fr))" },
          gap: 2,
          mb: 2,
          mt: 2,
        }}
      >
        {kpiItems.map((kpi, i) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={kpi.key}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.08 + i * 0.05 }}
            >
              <Card
                variant="outlined"
                sx={{
                  minWidth: 0,
                  height: "100%",
                  borderColor: "rgba(255,255,255,0.1)",
                  background: "linear-gradient(160deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0) 55%)",
                  transition: "transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease",
                  "&:hover": {
                    transform: "translateY(-3px)",
                    borderColor: "rgba(129, 140, 248, 0.35)",
                    boxShadow: "0 12px 36px rgba(0,0,0,0.28)",
                  },
                }}
              >
                <CardContent sx={{ py: 2.25 }}>
                  <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={1}>
                    <Box>
                      <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 600 }}>
                        {kpi.label}
                      </Typography>
                      {loading ? (
                        <Skeleton
                          variant="text"
                          width={72}
                          height={48}
                          sx={{ mt: 0.5, bgcolor: "rgba(255,255,255,0.08)" }}
                        />
                      ) : (
                        <Typography variant="h4" component="p" sx={{ mt: 0.25, fontWeight: 750, letterSpacing: "-0.03em" }}>
                          {kpi.value === null ? "—" : kpi.value}
                        </Typography>
                      )}
                      <Typography variant="caption" color="text.secondary">
                        {kpi.hint}
                      </Typography>
                    </Box>
                    <Box
                      sx={{
                        p: 1,
                        borderRadius: 2,
                        bgcolor: "rgba(129, 140, 248, 0.12)",
                        border: "1px solid rgba(255,255,255,0.08)",
                        display: "flex",
                      }}
                    >
                      <Icon size={22} strokeWidth={2} style={{ opacity: 0.9 }} />
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </Box>

      <DashboardInsightCards
        today={today}
        goals={goals}
        tasksToday={tasks}
        weekTasksByDate={weekTasksByDate}
        goalStats={goalStats}
        loading={loading}
      />

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "1.25fr 1fr" },
          gap: 2,
          mb: 3,
        }}
      >
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.1 }}>
          <Card
            {...(focusGoal
              ? { component: NextLink, href: `/goals/${focusGoal.id}` }
              : { component: "div" as const })}
            variant="outlined"
            sx={{
              borderColor: "rgba(255,255,255,0.1)",
              background:
                "linear-gradient(150deg, rgba(129,140,248,0.12) 0%, rgba(129,140,248,0.03) 45%, rgba(255,255,255,0.02) 100%)",
              textDecoration: "none",
              color: "inherit",
              display: "block",
              transition: "transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease",
              cursor: focusGoal ? "pointer" : "default",
              "&:hover": focusGoal
                ? {
                    transform: "translateY(-2px)",
                    boxShadow: "0 14px 40px rgba(0,0,0,0.3)",
                    borderColor: "rgba(129, 140, 248, 0.4)",
                  }
                : {},
            }}
          >
            <CardContent sx={{ p: 2.5 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Sparkles size={18} strokeWidth={2} style={{ opacity: 0.85 }} />
                  <Typography variant="subtitle2" color="text.secondary" fontWeight={600}>
                    Focus goal
                  </Typography>
                </Stack>
                <Stack direction="row" alignItems="center" spacing={0.5}>
                  <Chip size="small" variant="outlined" label={completionLabel} sx={{ fontWeight: 600 }} />
                  {focusGoal ? <ChevronRight size={18} style={{ opacity: 0.6 }} /> : null}
                </Stack>
              </Stack>
              <Typography variant="h6" sx={{ mb: 1, fontWeight: 650 }}>
                {focusGoal ? focusGoal.title : "No active goal"}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {focusGoal
                  ? focusGoal.description?.trim() || "Set a short description to keep your day aligned."
                  : "Create or activate a goal to turn this into your daily anchor."}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Daily completion
              </Typography>
              <LinearProgress
                variant="determinate"
                value={completion ?? 0}
                sx={{
                  mt: 0.75,
                  height: 8,
                  borderRadius: 99,
                  bgcolor: "rgba(255,255,255,0.08)",
                  "& .MuiLinearProgress-bar": {
                    borderRadius: 99,
                    background: "linear-gradient(90deg, #6366f1 0%, #818cf8 55%, #2dd4bf 100%)",
                  },
                }}
              />
              <Stack direction="row" spacing={1} sx={{ mt: 2, flexWrap: "wrap" }} useFlexGap>
                <Chip size="small" label={`${pendingTasks} pending`} variant="outlined" />
                <Chip size="small" label={`${doneToday ?? 0} done`} color="secondary" variant="outlined" />
              </Stack>
              {!focusGoal ? (
                <Button
                  component={NextLink}
                  href="/goals"
                  size="small"
                  variant="contained"
                  sx={{ mt: 2, borderRadius: 999 }}
                  endIcon={<ArrowRight size={16} />}
                >
                  Go to goals
                </Button>
              ) : null}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.14 }}>
          <Card variant="outlined" sx={{ borderColor: "rgba(255,255,255,0.1)", height: "100%" }}>
            <CardContent sx={{ p: 2.5, height: "100%", display: "flex", flexDirection: "column" }}>
              <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1.25 }}>
                <ClipboardList size={18} strokeWidth={2} style={{ opacity: 0.85 }} />
                <Typography variant="subtitle2" color="text.secondary" fontWeight={600}>
                  Recent tasks today
                </Typography>
              </Stack>
              {loading ? (
                <Stack spacing={1}>
                  {[1, 2, 3].map((k) => (
                    <Skeleton key={k} variant="rounded" height={52} sx={{ borderRadius: 2, bgcolor: "rgba(255,255,255,0.06)" }} />
                  ))}
                </Stack>
              ) : recentTasks.length === 0 ? (
                <Box sx={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", py: 2 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    No tasks yet for today. Add them on your day board.
                  </Typography>
                  <Button
                    component={NextLink}
                    href={`/day/${today}`}
                    variant="outlined"
                    size="small"
                    sx={{ alignSelf: "flex-start", borderRadius: 999 }}
                    endIcon={<ArrowRight size={16} />}
                  >
                    Open day
                  </Button>
                </Box>
              ) : (
                <Stack spacing={1} sx={{ flex: 1 }}>
                  {recentTasks.map((task, idx) => (
                    <motion.div
                      key={task.id}
                      initial={{ opacity: 0, x: 8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.04 }}
                    >
                      <Box
                        component={NextLink}
                        href={`/day/${today}`}
                        sx={{
                          display: "block",
                          p: 1.25,
                          borderRadius: 2,
                          border: "1px solid rgba(255,255,255,0.08)",
                          bgcolor: "rgba(255,255,255,0.02)",
                          textDecoration: "none",
                          color: "inherit",
                          transition: "background-color 0.15s ease, border-color 0.15s ease, transform 0.15s ease",
                          "&:hover": {
                            bgcolor: "rgba(129, 140, 248, 0.08)",
                            borderColor: "rgba(129, 140, 248, 0.25)",
                            transform: "translateX(2px)",
                          },
                        }}
                      >
                        <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {task.title}
                          </Typography>
                          <Chip
                            size="small"
                            label={task.status}
                            color={task.status === "done" ? "secondary" : "default"}
                            variant="outlined"
                            sx={{ fontWeight: 600 }}
                          />
                        </Stack>
                      </Box>
                    </motion.div>
                  ))}
                  <Button
                    component={NextLink}
                    href={`/day/${today}`}
                    size="small"
                    sx={{ mt: 1, alignSelf: "flex-start", fontWeight: 600 }}
                    endIcon={<ChevronRight size={16} />}
                  >
                    View all on day
                  </Button>
                </Stack>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </Box>

      <Divider sx={{ mb: 2.5 }} />
      <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1.5, fontWeight: 600 }}>
        Quick links
      </Typography>
      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
        {(
          [
            { href: "/goals", label: "Goals", variant: "contained" as const, icon: Target },
            { href: `/day/${today}`, label: `Today · ${today}`, variant: "outlined" as const, icon: CalendarDays },
            { href: `/review/${today}`, label: "Today's review", variant: "outlined" as const, icon: BookOpen },
            { href: "/analytics", label: "Analytics", variant: "outlined" as const, icon: BarChart3 },
          ] as const
        ).map((link, i) => {
          const Icon = link.icon;
          return (
            <motion.div key={link.href} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i }}>
              <Button
                component={NextLink}
                href={link.href}
                variant={link.variant}
                startIcon={<Icon size={18} strokeWidth={2} />}
                sx={{ borderRadius: 999, fontWeight: 600 }}
              >
                {link.label}
              </Button>
            </motion.div>
          );
        })}
      </Stack>
    </>
  );
}
