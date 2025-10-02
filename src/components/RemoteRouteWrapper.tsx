import React, { useEffect, useState } from "react";
import ErrorBoundary from "./ErrorBoundry";
import { dynamicImport } from "../dynamicImports";
import { injectReducer } from "../store/store";
import { Box, CircularProgress } from "@mui/material";

interface Props {
  remoteName: string;
  componentPath: string;
  reducerKey?: string;
  reducerPath?: string;
}

const RemoteRouteWrapper: React.FC<Props> = ({
  remoteName,
  componentPath,
  reducerKey,
  reducerPath,
}) => {
  const [Comp, setComp] = useState<React.ComponentType | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadRemote() {
      try {
        if (reducerKey && reducerPath) {
          const reducerMod = await dynamicImport(remoteName, reducerPath);
          injectReducer(reducerKey, reducerMod.default);
        }


        const compMod = await dynamicImport(remoteName, componentPath);
        if (!cancelled) {
          setComp(() => compMod.default || compMod);
        }
      } catch (err) {
        console.error(`❌ Failed to load remote: ${remoteName}`, err);
      }
    }

    loadRemote();
    return () => {
      cancelled = true;
    };
  }, [remoteName, componentPath, reducerKey, reducerPath]);

  return (

    <ErrorBoundary fallback={<div>⚠️ Remote crashed.</div>}>
      <React.Suspense fallback={<div>Loading remote...</div>}>
        {Comp ? (
          <Comp />
        ) : (
          <Box display="flex" justifyContent="center" alignItems="center" py={4}>
            <CircularProgress />
          </Box>
        )}
      </React.Suspense>
    </ErrorBoundary>
  );
};

export default RemoteRouteWrapper;
