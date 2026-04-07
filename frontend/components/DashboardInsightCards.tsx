"use client";

import * as React from "react";
import NextLink from "next/link";
import { AlertTriangle, Sparkles, X } from "lucide-react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { Goal } from "@/lib/goals-api";
import type { Task } from "@/lib/tasks-api";
import {
  computeDailyFocusSuggestions,
  computeStaleGoalInsights,
  type DailyFocusSuggestion,
  type StaleGoalInsight,
} from "@/lib/dashboard-insights";
import type { GoalTaskStat } from "@/lib/insights-api";

const LS_DAILY_FOCUS = "daymark.v1.dismissDailyFocusDate";
const LS_STALE = "daymark.v1.dismissStaleGoalIds";

function readDismissedStale(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(LS_STALE);
    if (!raw) return {};
    const o = JSON.parse(raw) as Record<string, string>;
    return typeof o === "object" && o !== null ? o : {};
  } catch {
    return {};
  }
}

function writeDismissedStale(goalId: string, today: string) {
  try {
    const cur = readDismissedStale();
    cur[goalId] = today;
    localStorage.setItem(LS_STALE, JSON.stringify(cur));
  } catch {
    /* ignore */
  }
}

type Props = {
  today: string;
  goals: Goal[];
  tasksToday: Task[];
  weekTasksByDate: Record<string, Task[]>;
  goalStats: GoalTaskStat[] | null;
  loading: boolean;
};

export function DashboardInsightCards({
  today,
  goals,
  tasksToday,
  weekTasksByDate,
  goalStats,
  loading,
}: Props) {
  const [dailyDismissed, setDailyDismissed] = React.useState(false);
  const [staleDismissed, setStaleDismissed] = React.useState<Record<string, boolean>>({});

  React.useEffect(() => {
    try {
      setDailyDismissed(localStorage.getItem(LS_DAILY_FOCUS) === today);
    } catch {
      setDailyDismissed(false);
    }
    const m = readDismissedStale();
    const next: Record<string, boolean> = {};
    for (const k of Object.keys(m)) {
      if (m[k] === today) next[k] = true;
    }
    setStaleDismissed(next);
  }, [today]);

  const activeGoals = React.useMemo(() => goals.filter((g) => g.status === "active"), [goals]);

  const pendingToday = React.useMemo(
    () => tasksToday.filter((t) => t.status === "pending"),
    [tasksToday]
  );

  const focusSuggestions = React.useMemo((): DailyFocusSuggestion[] => {
    if (loading || !pendingToday.length) return [];
    return computeDailyFocusSuggestions(today, pendingToday, weekTasksByDate, goals);
  }, [loading, pendingToday, weekTasksByDate, goals, today]);

  const staleInsights = React.useMemo((): StaleGoalInsight[] => {
    if (loading || !goalStats) return [];
    return computeStaleGoalInsights(activeGoals, goalStats, today);
  }, [loading, goalStats, activeGoals, today]);

  const visibleStale = staleInsights.filter((s) => !staleDismissed[s.goalId]);

  function dismissDaily() {
    try {
      localStorage.setItem(LS_DAILY_FOCUS, today);
    } catch {
      /* ignore */
    }
    setDailyDismissed(true);
  }

  function dismissStale(goalId: string) {
    writeDismissedStale(goalId, today);
    setStaleDismissed((prev) => ({ ...prev, [goalId]: true }));
  }

  if (loading) {
    return (
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "1fr 1fr" },
          gap: 2,
          mb: 2,
        }}
      >
        <Card variant="outlined" sx={{ borderColor: "rgba(255,255,255,0.1)", minHeight: 140 }} />
        <Card variant="outlined" sx={{ borderColor: "rgba(255,255,255,0.1)", minHeight: 140 }} />
      </Box>
    );
  }

  const showDailyCard = !dailyDismissed;
  const showStaleCard = visibleStale.length > 0;

  if (!showDailyCard && !showStaleCard) {
    return null;
  }

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr", lg: "1fr 1fr" },
        gap: 2,
        mb: 2,
      }}
    >
      {showDailyCard ? (
        <Card
          variant="outlined"
          sx={{
            borderColor: "rgba(129, 140, 248, 0.28)",
            background: "linear-gradient(145deg, rgba(129,140,248,0.1) 0%, rgba(15,15,22,0.4) 100%)",
            position: "relative",
          }}
        >
          <IconButton
            size="small"
            onClick={dismissDaily}
            aria-label="Dismiss daily focus"
            sx={{ position: "absolute", top: 8, right: 8, color: "text.secondary" }}
          >
            <X size={18} />
          </IconButton>
          <CardContent sx={{ p: 2.5, pr: 5 }}>
            <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1.5 }}>
              <Sparkles size={18} strokeWidth={2} style={{ opacity: 0.9 }} />
              <Typography variant="subtitle2" fontWeight={700}>
                Today&apos;s focus
              </Typography>
            </Stack>
            {focusSuggestions.length === 0 ? (
              <>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                  {pendingToday.length === 0
                    ? "No pending tasks for today — you’re caught up, or add tasks on your day board."
                    : "Couldn’t rank tasks — check your day board for what’s next."}
                </Typography>
                <Button component={NextLink} href={`/day/${today}`} size="small" variant="outlined" sx={{ borderRadius: 999 }}>
                  Open day
                </Button>
              </>
            ) : (
              <Stack spacing={1.25}>
                {focusSuggestions.map((s, i) => (
                  <Box
                    key={s.taskId}
                    sx={{
                      p: 1.25,
                      borderRadius: 2,
                      border: "1px solid rgba(255,255,255,0.08)",
                      bgcolor: "rgba(0,0,0,0.2)",
                    }}
                  >
                    <Typography variant="body2" fontWeight={650} sx={{ mb: 0.5 }}>
                      {i + 1}. {s.title}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.5 }}>
                      {s.rationale}
                    </Typography>
                  </Box>
                ))}
                <Button component={NextLink} href={`/day/${today}`} size="small" variant="text" sx={{ alignSelf: "flex-start" }}>
                  View on day board
                </Button>
              </Stack>
            )}
          </CardContent>
        </Card>
      ) : null}

      {showStaleCard ? (
        <Card
          variant="outlined"
          sx={{
            borderColor: "rgba(251, 191, 36, 0.25)",
            background: "linear-gradient(145deg, rgba(251,191,36,0.08) 0%, rgba(15,15,22,0.4) 100%)",
          }}
        >
          <CardContent sx={{ p: 2.5 }}>
            <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1.5 }}>
              <AlertTriangle size={18} strokeWidth={2} style={{ opacity: 0.9, color: "#fbbf24" }} />
              <Typography variant="subtitle2" fontWeight={700}>
                Goals needing attention
              </Typography>
            </Stack>
            <Stack spacing={1.5}>
              {visibleStale.map((s) => (
                <Box
                  key={s.goalId}
                  sx={{
                    p: 1.25,
                    borderRadius: 2,
                    border: "1px solid rgba(255,255,255,0.08)",
                    bgcolor: "rgba(0,0,0,0.2)",
                    position: "relative",
                  }}
                >
                  <IconButton
                    size="small"
                    onClick={() => dismissStale(s.goalId)}
                    aria-label={`Dismiss reminder for ${s.title}`}
                    sx={{ position: "absolute", top: 4, right: 4, color: "text.secondary" }}
                  >
                    <X size={16} />
                  </IconButton>
                  <Typography variant="body2" fontWeight={650} sx={{ pr: 3, mb: 0.5 }}>
                    {s.title}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 0.75 }}>
                    {s.nudge} {s.nextStep}
                  </Typography>
                  <Button
                    component={NextLink}
                    href={`/goals/${s.goalId}`}
                    size="small"
                    variant="outlined"
                    sx={{ borderRadius: 999 }}
                  >
                    Open goal
                  </Button>
                </Box>
              ))}
            </Stack>
          </CardContent>
        </Card>
      ) : null}
    </Box>
  );
}
