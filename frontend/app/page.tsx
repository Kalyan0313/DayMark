"use client";

import * as React from "react";
import { Archivo_Black, Inter, JetBrains_Mono } from "next/font/google";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { Heart, Layers, Sparkles } from "lucide-react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Grid from "@mui/material/Grid";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { LogoWordmark } from "@/components/LogoWordmark";
import { useAuth } from "@/contexts/auth-context";
import { getAccessToken } from "@/lib/auth-storage";
import { PRODUCT_NAME, PRODUCT_TAGLINE } from "@/lib/brand";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-landing",
});

/** Hero headline — condensed display, creative-agency style */
const heroDisplay = Archivo_Black({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

/** Hero subline — monospace, wide tracking */
const heroMono = JetBrains_Mono({
  weight: "500",
  subsets: ["latin"],
  display: "swap",
});

/** Matches login/register primary CTA: white fill, dark label, soft glow on hover */
const landingButtonPrimary = {
  bgcolor: "#ffffff",
  color: "#0a0a0a",
  fontWeight: 600,
  borderRadius: 2,
  boxShadow: "none",
  textTransform: "none" as const,
  "&:hover": {
    bgcolor: "rgba(255, 255, 255, 0.92)",
    color: "#0a0a0a",
    boxShadow: "0 0 24px rgba(255, 255, 255, 0.14)",
  },
};

const landingButtonSecondary = {
  color: "rgba(255, 255, 255, 0.92)",
  borderColor: "rgba(255, 255, 255, 0.42)",
  fontWeight: 600,
  borderRadius: 2,
  textTransform: "none" as const,
  "&:hover": {
    borderColor: "rgba(255, 255, 255, 0.65)",
    bgcolor: "rgba(255, 255, 255, 0.06)",
  },
};

const trustPoints = [
  {
    title: "One workspace",
    sub: "Goals, day tasks, and reviews in a single flow.",
    Icon: Layers,
  },
  {
    title: "Honest reviews",
    sub: "End-of-day reflection without the guilt-trip UI.",
    Icon: Heart,
  },
  {
    title: "AI on your terms",
    sub: "Gemini outlines are optional—edit before you save.",
    Icon: Sparkles,
  },
] as const;

/** Pexels (free stock) — planning, scheduling, and measurement */
const heroImages = {
  goalsPlanning:
    "https://images.pexels.com/photos/3183150/pexels-photo-3183150.jpeg?auto=compress&cs=tinysrgb&w=1200",
  calendarDay:
    "https://images.pexels.com/photos/590016/pexels-photo-590016.jpeg?auto=compress&cs=tinysrgb&w=800",
  analyticsReview:
    "https://images.pexels.com/photos/669610/pexels-photo-669610.jpeg?auto=compress&cs=tinysrgb&w=800",
} as const;

function HeroImageCollage() {
  return (
    <Box
      sx={{
        position: "relative",
        borderRadius: "20px",
        p: "1px",
        background:
          "linear-gradient(145deg, rgba(129, 140, 248, 0.5) 0%, rgba(45, 212, 191, 0.28) 42%, rgba(79, 70, 229, 0.22) 100%)",
        boxShadow:
          "0 32px 90px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255,255,255,0.05) inset",
      }}
    >
      <Box
        sx={{
          borderRadius: "19px",
          overflow: "hidden",
          bgcolor: "rgba(7, 7, 12, 0.94)",
          p: { xs: 1, sm: 1.25 },
        }}
      >
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1.25fr 1fr" },
            gridTemplateRows: {
              xs: "auto auto auto",
              sm: "minmax(140px, 1fr) minmax(140px, 1fr)",
            },
            gap: { xs: 1, sm: 1.25 },
            minHeight: { xs: 0, sm: 300 },
          }}
        >
          <Box
            component="img"
            src={heroImages.goalsPlanning}
            alt="People planning goals and work at a table with laptops"
            loading="eager"
            sx={{
              width: "100%",
              height: { xs: 200, sm: "100%" },
              minHeight: { sm: 280 },
              objectFit: "cover",
              borderRadius: "14px",
              gridColumn: { xs: "1", sm: "1" },
              gridRow: { xs: "1", sm: "1 / -1" },
            }}
          />
          <Box
            component="img"
            src={heroImages.calendarDay}
            alt="Calendar and daily planning on a desk"
            loading="lazy"
            sx={{
              width: "100%",
              height: { xs: 140, sm: "100%" },
              minHeight: { sm: 0 },
              objectFit: "cover",
              borderRadius: "14px",
              gridColumn: { xs: "1", sm: "2" },
              gridRow: { xs: "2", sm: "1" },
            }}
          />
          <Box
            component="img"
            src={heroImages.analyticsReview}
            alt="Analytics charts for reviewing progress"
            loading="lazy"
            sx={{
              width: "100%",
              height: { xs: 140, sm: "100%" },
              minHeight: { sm: 0 },
              objectFit: "cover",
              borderRadius: "14px",
              gridColumn: { xs: "1", sm: "2" },
              gridRow: { xs: "3", sm: "2" },
            }}
          />
        </Box>
      </Box>
    </Box>
  );
}

export default function HomePage() {
  const router = useRouter();
  const { user, isReady } = useAuth();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    if (isReady && user) {
      router.replace("/dashboard");
    }
  }, [isReady, user, router]);

  const bootingWithSession = mounted && !isReady && !!getAccessToken();
  const redirectingLoggedIn = isReady && !!user;

  if (bootingWithSession || redirectingLoggedIn) {
    return (
      <Box
        component="main"
        className={inter.className}
        sx={{ minHeight: "100vh", bgcolor: "#050508" }}
      />
    );
  }

  return (
    <Box
      component="main"
      className={inter.className}
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        fontFamily: "var(--font-landing), system-ui, sans-serif",
      }}
    >
      <Box
        component="header"
        sx={{
          position: "sticky",
          top: 0,
          zIndex: 10,
          borderBottom: 1,
          borderColor: "rgba(255,255,255,0.06)",
          backdropFilter: "blur(20px)",
          bgcolor: "rgba(5, 5, 8, 0.78)",
        }}
      >
        <Container maxWidth="lg" sx={{ py: { xs: 1.75, md: 2 } }}>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            spacing={2}
          >
            <Box
              component={NextLink}
              href="/"
              sx={{
                textDecoration: "none",
                display: "inline-flex",
                alignItems: "center",
                "&:hover": { opacity: 0.92 },
              }}
            >
              <LogoWordmark size="md" />
            </Box>
            <Stack direction="row" alignItems="center" spacing={1.5}>
              <Button
                component={NextLink}
                href="/register"
                variant="contained"
                sx={{ ...landingButtonPrimary, px: 2.5, py: 0.75 }}
              >
                Get started
              </Button>
            </Stack>
          </Stack>
        </Container>
      </Box>

      <Box
        className="landing-hero-surface"
        sx={{
          position: "relative",
          overflow: "hidden",
          borderBottom: 1,
          borderColor: "rgba(255,255,255,0.06)",
        }}
      >
        <Container
          maxWidth="lg"
          sx={{
            position: "relative",
            pt: "96px",
            pb: { xs: 5, md: 7 },
          }}
        >
          <Grid container spacing={{ xs: 4, md: 7 }} alignItems="center">
            <Grid size={{ xs: 12, lg: 6 }}>
              <motion.div
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              >
                <Box
                  component="h1"
                  className={heroDisplay.className}
                  sx={{
                    m: 0,
                    mb: 2.5,
                    maxWidth: { xs: "100%", sm: 620 },
                    fontSize: {
                      xs: "clamp(2.35rem, 9.5vw, 3.15rem)",
                      sm: "clamp(3rem, 8.5vw, 4.35rem)",
                    },
                    fontWeight: 400,
                    lineHeight: { xs: 0.95, sm: 0.92 },
                    letterSpacing: "-0.05em",
                    textTransform: "uppercase",
                    color: "#fafafa",
                  }}
                >
                  <Box component="span" sx={{ display: "block" }}>
                    Your routine
                  </Box>
                  <Box
                    component="span"
                    sx={{
                      display: "block",
                      color: "transparent",
                      WebkitTextStroke: "1.25px rgba(250, 250, 250, 0.92)",
                      textShadow: "0 0 0.5px rgba(250, 250, 250, 0.15)",
                    }}
                  >
                    One calm system
                  </Box>
                </Box>
                <Typography
                  component="p"
                  className={heroMono.className}
                  sx={{
                    maxWidth: 480,
                    mb: 3.5,
                    lineHeight: 1.65,
                    fontSize: { xs: "0.65rem", sm: "0.7rem" },
                    letterSpacing: "0.22em",
                    textTransform: "uppercase",
                    fontWeight: 500,
                    color: "rgba(255, 255, 255, 0.42)",
                  }}
                >
                  Plan the day, tie work to long-term goals, review honestly,
                  and use AI outlines only when you want them—without another
                  noisy dashboard.
                </Typography>
                <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                  <Button
                    component={NextLink}
                    href="/register"
                    variant="contained"
                    size="large"
                    sx={{
                      ...landingButtonPrimary,
                      minWidth: 176,
                      py: 1.4,
                      px: 2.5,
                    }}
                  >
                    Create free account
                  </Button>
                  <Button
                    component={NextLink}
                    href="/login"
                    variant="outlined"
                    size="large"
                    sx={{ ...landingButtonSecondary, minWidth: 132, py: 1.4 }}
                  >
                    Sign in
                  </Button>
                </Stack>
              </motion.div>
            </Grid>
            <Grid size={{ xs: 12, lg: 6 }}>
              <Box
                sx={{
                  maxWidth: 500,
                  mx: { xs: "auto", lg: "none" },
                  ml: { lg: "auto" },
                }}
              >
                <motion.div
                  initial={{ opacity: 0, y: 28, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{
                    duration: 0.65,
                    delay: 0.08,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <HeroImageCollage />
                </motion.div>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{
                    display: "block",
                    textAlign: "center",
                    mt: 2,
                    letterSpacing: "0.04em",
                    textTransform: "uppercase",
                    fontSize: "0.65rem",
                  }}
                >
                  Goals · Day plan · Review
                </Typography>
              </Box>
            </Grid>
          </Grid>

          <Grid
            container
            spacing={{ xs: 3, md: 4 }}
            sx={{
              mt: { xs: 5, md: 7 },
              pt: { xs: 4, md: 5 },
              borderTop: 1,
              borderColor: "rgba(255,255,255,0.07)",
            }}
          >
            {trustPoints.map(({ title, sub, Icon: TrustIcon }, i) => (
              <Grid key={title} size={{ xs: 12, sm: 4 }}>
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-24px" }}
                  transition={{
                    duration: 0.4,
                    delay: i * 0.08,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <Stack direction="row" spacing={1.75} alignItems="flex-start">
                    <Box
                      sx={{
                        flexShrink: 0,
                        mt: 0.25,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: 40,
                        height: 40,
                        borderRadius: "12px",
                        bgcolor: "rgba(129, 140, 248, 0.08)",
                        border: "1px solid rgba(129, 140, 248, 0.16)",
                        color: "primary.light",
                      }}
                    >
                      <TrustIcon size={20} strokeWidth={1.85} />
                    </Box>
                    <Box>
                      <Typography
                        variant="subtitle2"
                        fontWeight={700}
                        letterSpacing="-0.02em"
                        gutterBottom
                      >
                        {title}
                      </Typography>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ lineHeight: 1.65 }}
                      >
                        {sub}
                      </Typography>
                    </Box>
                  </Stack>
                </motion.div>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      <Box
        id="cta"
        sx={{
          scrollMarginTop: "88px",
          py: { xs: 7, md: 9 },
          borderTop: 1,
          borderBottom: 1,
          borderColor: "rgba(255,255,255,0.06)",
          background:
            "linear-gradient(180deg, rgba(99, 102, 241, 0.07) 0%, transparent 50%), rgba(6, 6, 12, 0.5)",
        }}
      >
        <Container maxWidth="sm" sx={{ textAlign: "center" }}>
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <Typography
              variant="h3"
              sx={{
                fontSize: { xs: "1.5rem", sm: "1.85rem" },
                fontWeight: 700,
                letterSpacing: "-0.03em",
                mb: 1.5,
              }}
            >
              Start your routine today
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 3, lineHeight: 1.75 }}>
              Free to try. No card required for the core experience.
            </Typography>
            <Button
              component={NextLink}
              href="/register"
              variant="contained"
              size="large"
              sx={{ ...landingButtonPrimary, px: 4, py: 1.4 }}
            >
              Get started free
            </Button>
          </motion.div>
        </Container>
      </Box>

      <Box
        component="footer"
        sx={{
          py: { xs: 5, md: 6 },
          mt: "auto",
          borderTop: 1,
          borderColor: "rgba(255,255,255,0.06)",
          bgcolor: "rgba(4, 4, 8, 0.35)",
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={4}>
            <Grid size={{ xs: 12, md: 4 }}>
              <Box sx={{ mb: 1 }}>
                <LogoWordmark size="lg" />
              </Box>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ lineHeight: 1.7 }}
              >
                {PRODUCT_TAGLINE} Built for people preparing for what’s next.
              </Typography>
            </Grid>
            <Grid size={{ xs: 6, sm: 4, md: 2 }}>
              <Typography
                variant="caption"
                fontWeight={700}
                color="text.secondary"
                letterSpacing="0.1em"
                display="block"
                sx={{ mb: 1.5 }}
              >
                Product
              </Typography>
              <Stack spacing={1}>
                <Link
                  component={NextLink}
                  href="/dashboard"
                  underline="hover"
                  variant="body2"
                  color="text.secondary"
                >
                  Dashboard
                </Link>
              </Stack>
            </Grid>
            <Grid size={{ xs: 6, sm: 4, md: 2 }}>
              <Typography
                variant="caption"
                fontWeight={700}
                color="text.secondary"
                letterSpacing="0.1em"
                display="block"
                sx={{ mb: 1.5 }}
              >
                Account
              </Typography>
              <Stack spacing={1}>
                <Link
                  component={NextLink}
                  href="/login"
                  underline="hover"
                  variant="body2"
                  color="text.secondary"
                >
                  Sign in
                </Link>
                <Link
                  component={NextLink}
                  href="/register"
                  underline="hover"
                  variant="body2"
                  color="text.secondary"
                >
                  Register
                </Link>
              </Stack>
            </Grid>
            <Grid size={{ xs: 12, sm: 4, md: 4 }}>
              <Typography
                variant="caption"
                fontWeight={700}
                color="text.secondary"
                letterSpacing="0.1em"
                display="block"
                sx={{ mb: 1.5 }}
              >
                Legal
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Use responsibly. Your data is scoped to your account on the
                server.
              </Typography>
            </Grid>
          </Grid>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mt: 4, pt: 3, borderTop: 1, borderColor: "divider" }}
          >
            © {new Date().getFullYear()} {PRODUCT_NAME}
          </Typography>
        </Container>
      </Box>
    </Box>
  );
}
