"use client";

import * as React from "react";
import { motion } from "motion/react";
import { Bell, CalendarClock, Globe2, Save, UserRound } from "lucide-react";
import Alert from "@mui/material/Alert";
import Autocomplete from "@mui/material/Autocomplete";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import Skeleton from "@mui/material/Skeleton";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useAuth } from "@/contexts/auth-context";
import { DEFAULT_USER_TIMEZONE } from "@/lib/date-utils";

export default function SettingsPage() {
  const { user, updateProfile } = useAuth();
  const [name, setName] = React.useState("");
  const [timezone, setTimezone] = React.useState<string>(DEFAULT_USER_TIMEZONE);
  const [weekStartsOn, setWeekStartsOn] = React.useState<"monday" | "sunday">("monday");
  const [saving, setSaving] = React.useState(false);
  const [message, setMessage] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const zones = React.useMemo(() => {
    try {
      return Intl.supportedValuesOf("timeZone");
    } catch {
      return [] as string[];
    }
  }, []);

  React.useEffect(() => {
    if (!user) return;
    setName(user.name ?? "");
    setTimezone(user.timezone?.trim() || DEFAULT_USER_TIMEZONE);
    setWeekStartsOn(user.weekStartsOn ?? "monday");
  }, [user]);

  const dirty = React.useMemo(() => {
    if (!user) return false;
    const tzSaved = user.timezone?.trim() || DEFAULT_USER_TIMEZONE;
    const tzNow = timezone?.trim() || DEFAULT_USER_TIMEZONE;
    return (
      name !== (user.name ?? "") ||
      tzNow !== tzSaved ||
      weekStartsOn !== (user.weekStartsOn ?? "monday")
    );
  }, [user, name, timezone, weekStartsOn]);

  async function handleSave() {
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      await updateProfile({
        name: name.trim(),
        timezone: timezone?.trim() || DEFAULT_USER_TIMEZONE,
        weekStartsOn,
      });
      setMessage("Saved.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  if (!user) {
    return (
      <Stack spacing={2} sx={{ maxWidth: 560 }}>
        <Skeleton variant="rounded" height={40} sx={{ bgcolor: "rgba(255,255,255,0.06)" }} />
        <Skeleton variant="rounded" height={220} sx={{ bgcolor: "rgba(255,255,255,0.06)" }} />
      </Stack>
    );
  }

  return (
    <>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
        <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ sm: "flex-start" }} spacing={2} sx={{ mb: 3 }}>
          <Box>
            <Typography variant="h5" component="h1" sx={{ fontWeight: 700, letterSpacing: "-0.03em", mb: 0.5 }}>
              Settings
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 520 }}>
              Profile and calendar preferences. “Today” in the nav, dashboard, day view, and daily quote use your time
              zone.
            </Typography>
          </Box>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Chip icon={<UserRound size={14} />} label={user.email} size="small" variant="outlined" sx={{ fontWeight: 500 }} />
            <Chip icon={<Globe2 size={14} />} label={timezone} size="small" variant="outlined" sx={{ fontWeight: 600 }} />
          </Stack>
        </Stack>
      </motion.div>

      {error ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      ) : null}
      {message ? (
        <Alert severity="success" sx={{ mb: 2 }}>
          {message}
        </Alert>
      ) : null}

      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.05 }}>
        <Card
          elevation={0}
          sx={{
            maxWidth: 640,
            border: "1px solid rgba(255,255,255,0.1)",
            background: "linear-gradient(145deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.01) 55%, transparent 100%)",
            transition: "box-shadow 0.2s ease",
            "&:hover": { boxShadow: "0 16px 48px rgba(0,0,0,0.28)" },
          }}
        >
          <CardContent sx={{ display: "flex", flexDirection: "column", gap: 2.5, p: { xs: 2.5, sm: 3 } }}>
            <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: -0.5 }}>
              <Bell size={18} strokeWidth={2} style={{ opacity: 0.85 }} />
              <Typography variant="subtitle1" fontWeight={650}>
                Profile
              </Typography>
            </Stack>

            <TextField
              label="Display name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              fullWidth
              helperText="Optional. Clear to remove."
            />

            <Stack direction="row" alignItems="center" spacing={1} sx={{ pt: 0.5 }}>
              <CalendarClock size={18} strokeWidth={2} style={{ opacity: 0.85 }} />
              <Typography variant="subtitle1" fontWeight={650}>
                Calendar
              </Typography>
            </Stack>

            {zones.length > 0 ? (
              <Autocomplete
                options={zones}
                value={timezone}
                onChange={(_e, v) => setTimezone(v ?? DEFAULT_USER_TIMEZONE)}
                autoHighlight
                isOptionEqualToValue={(a, b) => a === b}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Time zone"
                    helperText={`Default is ${DEFAULT_USER_TIMEZONE}. Pick any IANA zone from the list.`}
                  />
                )}
              />
            ) : (
              <TextField
                label="Time zone (IANA)"
                value={timezone}
                onChange={(e) => setTimezone(e.target.value === "" ? DEFAULT_USER_TIMEZONE : e.target.value)}
                fullWidth
                helperText={`Default is ${DEFAULT_USER_TIMEZONE}.`}
              />
            )}

            <FormControl fullWidth>
              <InputLabel id="week-start-label">Week starts on</InputLabel>
              <Select
                labelId="week-start-label"
                label="Week starts on"
                value={weekStartsOn}
                onChange={(e) => setWeekStartsOn(e.target.value as "monday" | "sunday")}
              >
                <MenuItem value="monday">Monday</MenuItem>
                <MenuItem value="sunday">Sunday</MenuItem>
              </Select>
            </FormControl>

            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                gap: 1,
                alignItems: "center",
                justifyContent: "space-between",
                pt: 0.5,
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
                {saving ? "Saving…" : "Save"}
              </Button>
            </Box>
          </CardContent>
        </Card>
      </motion.div>
    </>
  );
}
