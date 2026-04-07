"use client";

import { Fraunces } from "next/font/google";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import { useAuth } from "@/contexts/auth-context";
import { getDailyQuote } from "@/lib/daily-quote";
import { getDateStringInTimeZone } from "@/lib/date-utils";

const display = Fraunces({
  subsets: ["latin"],
  weight: ["400", "600"],
  display: "swap",
});

export function DailyQuoteCard() {
  const { user, isReady } = useAuth();
  const date = getDateStringInTimeZone(new Date(), user?.timezone);

  if (!isReady || !user) {
    return null;
  }

  const quote = getDailyQuote(user.id, date);

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2.5,
        mb: 3,
        borderLeft: 4,
        borderColor: "primary.main",
      }}
    >
      <Typography
        className={display.className}
        component="p"
        sx={{
          fontSize: "1.2rem",
          fontWeight: 600,
          lineHeight: 1.5,
          m: 0,
          color: "text.primary",
        }}
      >
        {quote.text}
      </Typography>
      {quote.author ? (
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ mt: 1.5, display: "block" }}
        >
          — {quote.author}
        </Typography>
      ) : null}
    </Paper>
  );
}
