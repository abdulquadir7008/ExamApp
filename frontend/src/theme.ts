import { alpha, createTheme, responsiveFontSizes } from '@mui/material/styles';

let theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#7C5CFF',
      light: '#A69BFF',
      dark: '#5A3EDB',
      contrastText: '#F7F8FF',
    },
    secondary: {
      main: '#18D7B8',
      light: '#61E7CF',
      dark: '#0EA68F',
      contrastText: '#041318',
    },
    info: {
      main: '#5CC8FF',
    },
    success: {
      main: '#18D7B8',
    },
    warning: {
      main: '#FFB84D',
    },
    error: {
      main: '#FF6B8B',
    },
    background: {
      default: '#07111F',
      paper: 'rgba(10, 18, 34, 0.78)',
    },
    text: {
      primary: '#F3F7FF',
      secondary: '#A4B0C3',
    },
  },
  shape: {
    borderRadius: 18,
  },
  typography: {
    fontFamily: '"Trebuchet MS", "Segoe UI", system-ui, sans-serif',
    h3: {
      fontWeight: 800,
      letterSpacing: '-0.03em',
    },
    h4: {
      fontWeight: 800,
      letterSpacing: '-0.03em',
    },
    h5: {
      fontWeight: 800,
      letterSpacing: '-0.02em',
    },
    h6: {
      fontWeight: 700,
      letterSpacing: '-0.01em',
    },
    button: {
      fontWeight: 700,
      letterSpacing: '0.02em',
      textTransform: 'none',
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        html: {
          scrollBehavior: 'smooth',
        },
        body: {
          backgroundColor: '#07111F',
          backgroundImage: [
            'radial-gradient(circle at top left, rgba(124, 92, 255, 0.24), transparent 34%)',
            'radial-gradient(circle at 80% 10%, rgba(24, 215, 184, 0.18), transparent 28%)',
            'radial-gradient(circle at 50% 110%, rgba(92, 200, 255, 0.16), transparent 30%)',
          ].join(', '),
          color: '#F3F7FF',
        },
        '*, *::before, *::after': {
          boxSizing: 'border-box',
        },
        '::selection': {
          backgroundColor: alpha('#7C5CFF', 0.4),
          color: '#FFFFFF',
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundImage: 'linear-gradient(135deg, rgba(8, 15, 30, 0.84), rgba(10, 18, 34, 0.66))',
          backdropFilter: 'blur(18px)',
          borderBottom: `1px solid ${alpha('#D9E2FF', 0.08)}`,
          boxShadow: 'none',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          border: `1px solid ${alpha('#D9E2FF', 0.08)}`,
          backgroundImage: 'linear-gradient(180deg, rgba(12, 19, 36, 0.88), rgba(7, 12, 25, 0.92))',
          backdropFilter: 'blur(16px)',
          boxShadow: '0 20px 50px rgba(1, 8, 20, 0.32)',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 999,
          paddingInline: '1rem',
        },
        contained: {
          backgroundImage: 'linear-gradient(135deg, #7C5CFF 0%, #18D7B8 100%)',
          boxShadow: '0 16px 35px rgba(124, 92, 255, 0.32)',
          '&:hover': {
            backgroundImage: 'linear-gradient(135deg, #8A70FF 0%, #20E1C4 100%)',
            boxShadow: '0 20px 44px rgba(124, 92, 255, 0.44)',
          },
        },
        outlined: {
          borderColor: alpha('#D9E2FF', 0.18),
          color: '#F3F7FF',
          '&:hover': {
            borderColor: alpha('#7C5CFF', 0.6),
            backgroundColor: alpha('#7C5CFF', 0.08),
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 999,
          fontWeight: 700,
          backdropFilter: 'blur(10px)',
        },
        outlined: {
          borderColor: alpha('#D9E2FF', 0.15),
          backgroundColor: alpha('#FFFFFF', 0.02),
        },
      },
    },
    MuiAccordion: {
      styleOverrides: {
        root: {
          backgroundImage: 'linear-gradient(180deg, rgba(12, 19, 36, 0.9), rgba(7, 12, 25, 0.92))',
          border: `1px solid ${alpha('#D9E2FF', 0.08)}`,
          boxShadow: '0 20px 50px rgba(1, 8, 20, 0.22)',
          borderRadius: '20px !important',
          overflow: 'hidden',
          '&:before': {
            display: 'none',
          },
        },
      },
    },
    MuiTableContainer: {
      styleOverrides: {
        root: {
          border: `1px solid ${alpha('#D9E2FF', 0.08)}`,
          backgroundImage: 'linear-gradient(180deg, rgba(9, 15, 29, 0.92), rgba(6, 10, 20, 0.96))',
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderColor: alpha('#D9E2FF', 0.08),
        },
        head: {
          color: '#EAF0FF',
          fontWeight: 800,
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          backgroundImage: 'linear-gradient(180deg, rgba(12, 19, 36, 0.98), rgba(7, 12, 25, 0.98))',
          border: `1px solid ${alpha('#D9E2FF', 0.08)}`,
          boxShadow: '0 30px 80px rgba(1, 8, 20, 0.5)',
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        variant: 'outlined',
      },
    },
  },
});

theme = responsiveFontSizes(theme);

export default theme;
