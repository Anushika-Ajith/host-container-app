export async function loadRemote(remoteName: string, remoteUrl: string) {
  if ((window as any)[remoteName]) {
    return;
  }

  try {
    await new Promise<void>((resolve, reject) => {
      const script = document.createElement("script");
      script.src = remoteUrl;
      script.type = "text/javascript";
      script.async = true;

      script.onload = () => {
        resolve();
      };

      script.onerror = () => {
        console.error(`[MF] Failed to load remote: ${remoteName} from ${remoteUrl}`);
        reject(new Error(`Failed to load remote: ${remoteName}`));
      };

      document.head.appendChild(script);
    });

    await __webpack_init_sharing__("default");
    const container = (window as any)[remoteName];
    if (!container) {
      throw new Error(`Remote container ${remoteName} not found after loading script`);
    }
    await container.init(__webpack_share_scopes__.default);

  } catch (error) {
    console.error(`[MF] Error loading remote ${remoteName}:`, error);
    throw error; 
  }
}
