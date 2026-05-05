import React, { useState } from 'react';
import { keyframes } from '@emotion/react';
import {
  AdminPanelSettings as AdminIcon,
  FlashOnRounded as FlashIcon,
  School as SchoolIcon,
  StorageRounded as StorageIcon,
  ViewInAr as ViewInArIcon,
} from '@mui/icons-material';
import {
  AppBar,
  Box,
  Button,
  ButtonGroup,
  Chip,
  Container,
  CssBaseline,
  Fade,
  GlobalStyles,
  Stack,
  ThemeProvider,
  Toolbar,
  Typography,
} from '@mui/material';
import AdminView from './components/admin/AdminView';
import StudentView from './components/student/StudentView';
import { ViewMode } from './types';
import theme from './theme';

const drift = keyframes`
  0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
  50% { transform: translate3d(0, -16px, 0) scale(1.04); }
`;

const headerGlow = keyframes`
  0%, 100% { opacity: 0.7; transform: translateX(-2%); }
  50% { opacity: 1; transform: translateX(2%); }
`;

/**
 * Root application component.
 * Provides the role switcher (Admin / Student) and renders the appropriate view.
 */
const App: React.FC = () => {
  const [view, setView] = useState<ViewMode>('admin');
  const isAdmin = view === 'admin';

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <GlobalStyles
        styles={{
          html: { minHeight: '100%' },
          body: { minHeight: '100%', margin: 0 },
          '#root': { minHeight: '100vh' },
        }}
      />

      <Box
        sx={{
          minHeight: '100vh',
          position: 'relative',
          overflow: 'hidden',
          background:
            'linear-gradient(180deg, rgba(7, 17, 31, 0.96) 0%, rgba(5, 11, 22, 1) 100%)',
        }}
      >
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            '&::before, &::after': {
              content: '""',
              position: 'absolute',
              borderRadius: '50%',
              filter: 'blur(44px)',
              opacity: 0.6,
              animation: `${drift} 12s ease-in-out infinite`,
            },
            '&::before': {
              width: 240,
              height: 240,
              top: 32,
              left: -56,
              background: 'radial-gradient(circle, rgba(124, 92, 255, 0.34), transparent 68%)',
            },
            '&::after': {
              width: 280,
              height: 280,
              right: -72,
              top: 180,
              background: 'radial-gradient(circle, rgba(24, 215, 184, 0.26), transparent 68%)',
              animationDelay: '-5s',
            },
          }}
        />

        <AppBar position="sticky">
          <Toolbar
            sx={{
              minHeight: { xs: 'auto', md: 86 },
              px: { xs: 1.25, sm: 2, md: 4 },
              py: { xs: 1.15, md: 0 },
              gap: { xs: 1.25, md: 2 },
              display: 'flex',
              flexDirection: { xs: 'column', md: 'row' },
              alignItems: { xs: 'stretch', md: 'center' },
            }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: { xs: 'center', md: 'center' },
                justifyContent: { xs: 'center', md: 'flex-start' },
                flexDirection: { xs: 'column', sm: 'row' },
                gap: { xs: 0.75, sm: 1.5 },
                flexGrow: 1,
                width: '100%',
                textAlign: { xs: 'center', md: 'left' },
              }}
            >
              <Box
                sx={{
                  width: { xs: 40, sm: 46 },
                  height: { xs: 40, sm: 46 },
                  borderRadius: 3,
                  background: 'linear-gradient(135deg, #7C5CFF 0%, #18D7B8 100%)',
                  display: 'grid',
                  placeItems: 'center',
                  boxShadow: '0 14px 30px rgba(124, 92, 255, 0.4)',
                  flex: '0 0 auto',
                  mx: { xs: 'auto', sm: 0 },
                }}
              >
                <ViewInArIcon sx={{ color: '#fff', fontSize: { xs: 24, sm: 28 } }} />
              </Box>
              <Box sx={{ minWidth: 0, width: { xs: '100%', sm: 'auto' } }}>
                <Typography
                  variant="h6"
                  sx={{
                    lineHeight: 1.05,
                    fontSize: { xs: '0.95rem', sm: '1.125rem', md: '1.25rem' },
                    fontWeight: 800,
                    whiteSpace: { xs: 'normal', sm: 'nowrap' },
                  }}
                >
                  Exam Management System
                </Typography>
                <Typography
                  variant="caption"
                  sx={{
                    color: 'text.secondary',
                    display: 'block',
                    mt: 0.25,
                    maxWidth: { xs: 240, sm: 'none' },
                    mx: { xs: 'auto', md: 0 },
                    lineHeight: 1.25,
                  }}
                >
                  A sharper workflow for admins and students
                </Typography>
              </Box>
            </Box>

            <ButtonGroup
              variant="outlined"
              aria-label="role switcher"
              sx={{
                width: { xs: '100%', sm: 'auto' },
                backgroundColor: 'rgba(255,255,255,0.02)',
                borderRadius: 999,
                p: 0.3,
                backdropFilter: 'blur(16px)',
                boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.04)',
                overflow: 'hidden',
              }}
            >
              <Button
                onClick={() => setView('admin')}
                startIcon={<AdminIcon />}
                data-testid="role-switch-admin"
                sx={{
                  flex: { xs: 1, sm: 'initial' },
                  minWidth: { xs: 0, sm: 120 },
                  fontSize: { xs: '0.82rem', sm: '0.95rem' },
                  color: isAdmin ? 'primary.contrastText' : 'text.secondary',
                  bgcolor: isAdmin ? 'rgba(124, 92, 255, 0.22)' : 'transparent',
                  borderColor: 'transparent',
                  py: { xs: 0.95, sm: 1.3 },
                  '&:hover': {
                    borderColor: 'transparent',
                    bgcolor: isAdmin ? 'rgba(124, 92, 255, 0.28)' : 'rgba(255,255,255,0.05)',
                  },
                }}
              >
                Admin
              </Button>
              <Button
                onClick={() => setView('student')}
                startIcon={<SchoolIcon />}
                data-testid="role-switch-student"
                sx={{
                  flex: { xs: 1, sm: 'initial' },
                  minWidth: { xs: 0, sm: 120 },
                  fontSize: { xs: '0.82rem', sm: '0.95rem' },
                  color: !isAdmin ? 'primary.contrastText' : 'text.secondary',
                  bgcolor: !isAdmin ? 'rgba(24, 215, 184, 0.22)' : 'transparent',
                  borderColor: 'transparent',
                  py: { xs: 0.95, sm: 1.3 },
                  '&:hover': {
                    borderColor: 'transparent',
                    bgcolor: !isAdmin ? 'rgba(24, 215, 184, 0.28)' : 'rgba(255,255,255,0.05)',
                  },
                }}
              >
                Student
              </Button>
            </ButtonGroup>
          </Toolbar>
        </AppBar>

        <Container maxWidth="xl" sx={{ position: 'relative', py: { xs: 2, md: 4 } }}>
          <Box
            sx={{
              mb: 3,
              p: { xs: 2.25, sm: 2.75, md: 3.5 },
              borderRadius: { xs: 4, md: 5 },
              border: '1px solid rgba(255,255,255,0.08)',
              background:
                'linear-gradient(135deg, rgba(12, 20, 39, 0.94), rgba(8, 14, 28, 0.82))',
              boxShadow: '0 20px 60px rgba(1, 8, 20, 0.34)',
              backdropFilter: 'blur(20px)',
              maxWidth: 1200,
              mx: 'auto',
              position: 'relative',
              overflow: 'hidden',
              '&::after': {
                content: '""',
                position: 'absolute',
                inset: 'auto -20% -35% -20%',
                height: 120,
                background:
                  'linear-gradient(90deg, transparent, rgba(124,92,255,0.18), rgba(24,215,184,0.16), transparent)',
                animation: `${headerGlow} 8s ease-in-out infinite`,
                pointerEvents: 'none',
              },
            }}
          >
            <Stack
              direction={{ xs: 'column', md: 'row' }}
              spacing={{ xs: 2.25, md: 3 }}
              alignItems="center"
              justifyContent="space-between"
            >
              <Box
                sx={{
                  flex: 1,
                  width: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: { xs: 'center', md: 'flex-start' },
                  textAlign: { xs: 'center', md: 'left' },
                }}
              >
                <Chip
                  icon={<FlashIcon />}
                  label={isAdmin ? 'Admin control room' : 'Student experience'}
                  color="secondary"
                  sx={{
                    mb: 1.25,
                    mx: { xs: 'auto', md: 0 },
                  }}
                />
                <Typography
                  variant="h4"
                  sx={{
                    mb: 1,
                    fontSize: { xs: '1.55rem', sm: '2rem', md: '2.125rem' },
                    lineHeight: 1.1,
                    maxWidth: 760,
                  }}
                >
                  {isAdmin
                    ? 'Manage exams with a cleaner, bolder interface.'
                    : 'A focused exam view that feels polished and fast.'}
                </Typography>
                <Typography
                  variant="body1"
                  color="text.secondary"
                  sx={{
                    maxWidth: 760,
                    fontSize: { xs: '0.96rem', sm: '1rem' },
                    lineHeight: 1.5,
                  }}
                >
                  The design now uses deeper contrast, glass-style panels, and motion accents to make the product feel more premium in front of a client.
                </Typography>
              </Box>

              <Stack
                direction="row"
                spacing={1}
                flexWrap="wrap"
                useFlexGap
                justifyContent={{ xs: 'center', md: 'flex-end' }}
                sx={{
                  width: { xs: '100%', md: 'auto' },
                  maxWidth: { md: 360 },
                  alignSelf: { xs: 'center', md: 'center' },
                }}
              >
                <Chip icon={<StorageIcon />} label="PostgreSQL backed" variant="outlined" />
                <Chip icon={<FlashIcon />} label="Smooth motion" variant="outlined" />
                <Chip label={isAdmin ? 'Admin mode' : 'Student mode'} color={isAdmin ? 'primary' : 'secondary'} />
              </Stack>
            </Stack>
          </Box>

          <Fade in key={view} timeout={350}>
            <Box component="main">
              {isAdmin ? <AdminView /> : <StudentView />}
            </Box>
          </Fade>
        </Container>
      </Box>
    </ThemeProvider>
  );
};

export default App;
