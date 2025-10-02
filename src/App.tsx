import React, { Suspense, useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "./store/store";
import { loadRemote } from "./loadRemote";
import { dynamicImport } from "./dynamicImports";
import Navbar from "./components/Navbar";
import { registerPlugin } from "./store/pluginSlice";
import { userHasAccess } from "./utils/accessControl";
import { Box, CircularProgress, Typography, Snackbar, Alert as MuiAlert } from "@mui/material";
import RemoteRouteWrapper from "./components/RemoteRouteWrapper";
import HomePage from "./HomePage";

const App: React.FC = () => {
  const dispatch = useDispatch();
  const plugins = useSelector((state: RootState) => state.plugins.items);
  const currentUser = useSelector((s: RootState) => s.user.currentUser);
  const role = currentUser?.role ?? null;

  const [failedRemotes, setFailedRemotes] = useState<string[]>([]);
  const [loadingRemotes, setLoadingRemotes] = useState(true);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);

  // Load remotes at startup
  useEffect(() => {
    async function initRemotes() {
      const config = await fetch("/remotes.config.json").then((res) => res.json());

      for (const [remoteName, remoteUrl] of Object.entries(config)) {
        try {
          await loadRemote(remoteName, remoteUrl as string);

          try {
            const metaModule = await dynamicImport(remoteName, "./pluginMeta");
            const meta = metaModule.default || metaModule;
            if (meta && meta.routes) {
              dispatch(registerPlugin({ ...meta, remoteName }));
            }
          } catch {
            console.warn(`[Host] No pluginMeta found for ${remoteName}`);
          }
        } catch (err) {
          console.error(`[Host] Failed to load remote: ${remoteName}`, err);
          setFailedRemotes((prev) => [...prev, remoteName]);
        }
      }

      setLoadingRemotes(false);
    }
    initRemotes();
  }, [dispatch]);

  // Flatten plugin routes
  const pluginRoutes = plugins.flatMap((p) =>
    p.routes.map((r) => ({
      ...r,
      pluginName: p.name,
      remoteName: p.remoteName,
    }))
  );

  // Helper to get a route definition by path
  const getRoute = (path: string) => pluginRoutes.find((r) => r.path === path);


  useEffect(() => {
    if (role === null) {
      setShowLoginPrompt(true);
    }
  }, [role]);

  const bookingFormRoute = getRoute("/bookingForm");

  return (
    <BrowserRouter>
      <Navbar />

      <Suspense
        fallback={
          <Box
            display="flex"
            flexDirection="column"
            justifyContent="center"
            alignItems="center"
            height="80vh"
          >
            <CircularProgress />
            <Typography variant="body1" sx={{ mt: 2 }}>
              Loading page...
            </Typography>
          </Box>
        }
      >
        {loadingRemotes ? (
          // CASE 1: still loading
          <Box
            display="flex"
            flexDirection="column"
            justifyContent="center"
            alignItems="center"
            height="80vh"
          >
            <CircularProgress />
            <Typography variant="body1" sx={{ mt: 2 }}>
              Loading plugins...
            </Typography>
          </Box>
        ) : plugins.length === 0 ? (
          // CASE 2: finished but no plugins
          <Box sx={{ m: 2 }}>
            {failedRemotes.length > 0 ? (
              failedRemotes.map((name) => (
                <MuiAlert key={name} severity="error" sx={{ mb: 1 }}>
                  Failed to load remote <strong>{name}</strong>. Some features may not be available.
                </MuiAlert>
              ))
            ) : (
              <MuiAlert severity="info">No plugins available.</MuiAlert>
            )}
          </Box>
        ) : (
          // CASE 3: plugins loaded
          <>
            {failedRemotes.length > 0 && (
              <Box sx={{ m: 2 }}>
                {failedRemotes.map((name) => (
                  <MuiAlert key={name} severity="error" sx={{ mb: 1 }}>
                    Failed to load remote <strong>{name}</strong>. Some features may not be available.
                  </MuiAlert>
                ))}
              </Box>
            )}

            <Routes>
              {/* Home page */}
              <Route path="/" element={<HomePage />} />

              {/* Booking form route */}
              <Route
                path="/bookingForm"
                element={
                  role === null ? (
                    <MuiAlert severity="info">
                      You must <strong>log in</strong> to access this page.
                    </MuiAlert>
                  ) : bookingFormRoute ? (
                    <RemoteRouteWrapper
                      remoteName={bookingFormRoute.remoteName}
                      componentPath={bookingFormRoute.component}
                      reducerKey="bookings"
                      reducerPath="./bookingReducer"
                    />
                  ) : (
                    <MuiAlert severity="error">Booking module not available.</MuiAlert>
                  )
                }
              />

              {/* Plugin routes */}
              {pluginRoutes
                .filter((r) => userHasAccess(role, r.permissions) && r.path !== "/bookingForm")
                .map((r) => {
                  const Wrapper = () => (
                    <RemoteRouteWrapper
                      remoteName={r.remoteName}
                      componentPath={r.component}
                    />
                  );
                  return (
                    <Route
                      key={`${r.remoteName}-${r.path}`}
                      path={r.path}
                      element={<Wrapper />}
                    />
                  );
                })}

              {/* Access denied (if logged in but not allowed) */}
              {pluginRoutes
                .filter((r) => !userHasAccess(role, r.permissions) && r.path !== "/bookingForm")
                .map((r) => (
                  <Route
                    key={`denied-${r.remoteName}-${r.path}`}
                    path={r.path}
                    element={
                      <MuiAlert severity="warning" sx={{ m: 2 }}>
                        Access denied: {r.permissions?.join(", ") || "Restricted"}
                      </MuiAlert>
                    }
                  />
                ))}

              {/* Default fallback */}
              <Route path="*" element={<div>404 Not Found</div>} />
            </Routes>
          </>
        )}

        {/* Global Snackbar */}
        <Snackbar
          open={showLoginPrompt}
          autoHideDuration={4000}
          onClose={() => setShowLoginPrompt(false)}
          anchorOrigin={{ vertical: "top", horizontal: "center" }}
        >
          <MuiAlert severity="info" sx={{ width: "100%" }}>
            Please log in to access features.
          </MuiAlert>
        </Snackbar>
      </Suspense>
    </BrowserRouter>
  );
};

export default App;
