"use client";

import * as React from "react";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X } from "lucide-react";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import { LogoWordmark } from "@/components/LogoWordmark";
import { getDateStringInTimeZone } from "@/lib/date-utils";
import { useAuth } from "@/contexts/auth-context";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const today = getDateStringInTimeZone(new Date(), user?.timezone);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const navItems = [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/goals", label: "Goals" },
    { href: "/analytics", label: "Analytics" },
    { href: "/settings", label: "Settings" },
    { href: `/day/${today}`, label: "Day" },
    { href: `/review/${today}`, label: "Review" },
  ];

  function isActive(itemHref: string): boolean {
    if (itemHref.startsWith("/day/")) return pathname.startsWith("/day/");
    if (itemHref.startsWith("/review/")) return pathname.startsWith("/review/");
    return pathname === itemHref || pathname.startsWith(`${itemHref}/`);
  }

  React.useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <header className="flex w-full justify-center px-4 py-6">
        <div className="relative z-10 flex w-full max-w-6xl items-center justify-between rounded-full border border-white/10 bg-[rgba(22,24,28,0.88)] px-4 py-3 shadow-[0_12px_40px_rgba(0,0,0,0.45)] backdrop-blur-xl md:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <motion.div
              initial={{ opacity: 0.9 }}
              animate={{ opacity: 1 }}
              whileHover={{ scale: 1.02 }}
              transition={{ duration: 0.2 }}
            >
              <NextLink href="/dashboard" className="block truncate transition-opacity hover:opacity-90">
                <LogoWordmark size="md" />
              </NextLink>
            </motion.div>
          </div>

          <nav className="hidden items-center gap-1 lg:flex lg:gap-0.5 xl:gap-1" aria-label="Main">
            {navItems.map((item) => {
              const active = isActive(item.href);
              return (
                <motion.div
                  key={item.href}
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  whileHover={{ scale: 1.04 }}
                >
                  <NextLink
                    href={item.href}
                    className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
                      active
                        ? "text-indigo-300"
                        : "text-zinc-400 hover:text-zinc-100"
                    }`}
                  >
                    {item.label}
                  </NextLink>
                </motion.div>
              );
            })}
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            {user?.email ? (
              <span className="hidden max-w-[160px] truncate text-xs text-zinc-500 xl:inline">{user.email}</span>
            ) : null}
            <motion.div
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.25, delay: 0.1 }}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.98 }}
            >
              <button
                type="button"
                onClick={() => void logout()}
                className="inline-flex items-center justify-center rounded-full bg-zinc-100 px-4 py-2 text-sm font-semibold text-zinc-900 shadow-sm transition-colors hover:bg-white"
              >
                Log out
              </button>
            </motion.div>
          </div>

          <motion.button
            type="button"
            className="flex items-center rounded-full border border-white/15 bg-white/5 p-2 text-zinc-100 lg:hidden shrink-0"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            whileTap={{ scale: 0.92 }}
          >
            <Menu className="h-6 w-6" strokeWidth={2} />
          </motion.button>
        </div>

        <AnimatePresence>
          {mobileOpen ? (
            <motion.div
              className="fixed inset-0 z-50 flex flex-col bg-[#0c0d10] px-6 pt-24 lg:hidden"
              initial={{ opacity: 0, x: "100%" }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 320 }}
            >
              <motion.button
                type="button"
                className="absolute right-6 top-6 rounded-full p-2 text-zinc-100"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                whileTap={{ scale: 0.92 }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.15 }}
              >
                <X className="h-7 w-7" strokeWidth={2} />
              </motion.button>

              <div className="flex flex-col gap-5">
                {navItems.map((item, i) => (
                  <motion.div
                    key={item.href}
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.06 + 0.08 }}
                  >
                    <NextLink
                      href={item.href}
                      className={`block text-lg font-medium ${
                        isActive(item.href) ? "text-indigo-300" : "text-zinc-100"
                      }`}
                      onClick={() => setMobileOpen(false)}
                    >
                      {item.label}
                    </NextLink>
                  </motion.div>
                ))}

                {user?.email ? (
                  <p className="truncate border-t border-white/10 pt-6 text-sm text-zinc-500">{user.email}</p>
                ) : null}

                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.45 }}
                  className="pt-2"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      void logout();
                    }}
                    className="inline-flex w-full items-center justify-center rounded-full bg-zinc-100 py-3.5 text-base font-semibold text-zinc-900 transition-colors hover:bg-white"
                  >
                    Log out
                  </button>
                </motion.div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </header>

      <Container component="main" maxWidth="lg" sx={{ py: { xs: 2.5, md: 3.5 }, flex: 1 }}>
        {children}
      </Container>
    </Box>
  );
}
