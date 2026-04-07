"use client";

import * as React from "react";
import NextLink from "next/link";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Container from "@mui/material/Container";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";

export default function ForgotPasswordPage() {
  return (
    <Box
      component="main"
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        bgcolor: "transparent",
      }}
    >
      <Container maxWidth="sm">
        <Card elevation={0} sx={{ maxWidth: 460, mx: "auto" }}>
          <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
            <Typography variant="h5" component="h1" gutterBottom>
              Reset password
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
              Password reset by email is not set up yet. It needs a mail provider
              (e.g. Resend or SendGrid) and a verified sender domain.
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              For now, if you forget your password, create a new account with a
              different email or ask an administrator to reset your hash in the
              database.
            </Typography>
            <Button component={NextLink} href="/login" variant="contained">
              Back to sign in
            </Button>
            <Typography variant="body2" sx={{ mt: 2 }}>
              No account?{" "}
              <Link component={NextLink} href="/register">
                Register
              </Link>
            </Typography>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
