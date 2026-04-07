import { createTheme } from "@mui/material/styles";

/** Visible on dark fields; native picker glyph is often low-contrast in dark mode. */
const DATE_PICKER_INDICATOR_SVG = encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#d4d4d8"><path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zm0-12H5V6h14v2z"/></svg>`,
);

const primary = {
  main: "#818cf8",
  light: "#a5b4fc",
  dark: "#6366f1",
};

const secondary = {
  main: "#2dd4bf",
  light: "#5eead4",
  dark: "#14b8a6",
};

export const theme = createTheme({
  palette: {
    mode: "dark",
    primary,
    secondary,
    background: {
      default: "transparent",
      paper: "rgba(28, 31, 35, 0.76)",
    },
    divider: "rgba(255, 255, 255, 0.08)",
  },
  shape: {
    borderRadius: 14,
  },
  typography: {
    h5: {
      fontWeight: 650,
      letterSpacing: "-0.02em",
    },
    h6: {
      fontWeight: 620,
      letterSpacing: "-0.015em",
    },
    subtitle2: {
      fontWeight: 600,
    },
  },
  transitions: {
    duration: {
      shortest: 150,
      shorter: 150,
      short: 200,
      standard: 250,
      complex: 300,
      enteringScreen: 225,
      leavingScreen: 195,
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: "transparent",
        },
        '.MuiInputBase-input[type="date"]::-webkit-calendar-picker-indicator, .MuiInputBase-input[type="datetime-local"]::-webkit-calendar-picker-indicator':
          {
            cursor: "pointer",
            opacity: "1 !important",
            filter: "invert(1) brightness(1.28) contrast(1.15) !important",
          },
      },
    },
    MuiContainer: {
      styleOverrides: {
        root: {
          paddingLeft: 20,
          paddingRight: 20,
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage:
            "linear-gradient(145deg, rgba(255, 255, 255, 0.06) 0%, rgba(255, 255, 255, 0.02) 45%, rgba(255, 255, 255, 0) 100%)",
          backdropFilter: "blur(14px)",
          border: "1px solid rgba(255, 255, 255, 0.07)",
          borderRadius: 16,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundImage:
            "linear-gradient(155deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0) 55%)",
          backdropFilter: "blur(12px)",
          border: "1px solid rgba(255, 255, 255, 0.06)",
          borderRadius: 16,
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundImage:
            "linear-gradient(90deg, rgba(14, 14, 24, 0.92) 0%, rgba(18, 18, 32, 0.88) 45%, rgba(14, 14, 24, 0.92) 100%)",
          backdropFilter: "blur(16px)",
          borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        containedPrimary: {
          background: `linear-gradient(135deg, ${primary.light} 0%, ${primary.main} 45%, ${primary.dark} 100%)`,
          boxShadow: "0 4px 18px rgba(99, 102, 241, 0.35)",
          borderRadius: 12,
          textTransform: "none",
          fontWeight: 600,
          "&:hover": {
            background: `linear-gradient(135deg, #b4b9ff 0%, ${primary.light} 40%, ${primary.main} 100%)`,
            boxShadow: "0 6px 22px rgba(99, 102, 241, 0.45)",
          },
        },
        outlined: {
          borderColor: "rgba(129, 140, 248, 0.45)",
          borderRadius: 12,
          textTransform: "none",
          fontWeight: 600,
          "&:hover": {
            borderColor: "rgba(165, 180, 252, 0.65)",
            backgroundColor: "rgba(99, 102, 241, 0.08)",
          },
        },
        text: {
          textTransform: "none",
          borderRadius: 10,
          fontWeight: 600,
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        variant: "outlined",
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          backgroundColor: "rgba(255, 255, 255, 0.015)",
        },
        input: {
          '&[type="date"]::-webkit-calendar-picker-indicator, &[type="datetime-local"]::-webkit-calendar-picker-indicator':
            {
              cursor: "pointer",
              opacity: 1,
              width: 22,
              height: 22,
              marginLeft: 4,
              padding: 0,
              backgroundColor: "transparent",
              backgroundImage: `url("data:image/svg+xml,${DATE_PICKER_INDICATOR_SVG}")`,
              backgroundSize: "18px 18px",
              backgroundRepeat: "no-repeat",
              backgroundPosition: "center",
            },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          fontWeight: 600,
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          "&.Mui-selected": {
            backgroundColor: "rgba(129, 140, 248, 0.16)",
          },
        },
      },
    },
  },
});
