import { useEffect, useRef, useState } from "react";
import PlayerImage from "../playerImage";
import { multiGetUserThumbnails3D } from "../../services/thumbnails";
import { getBaseUrl } from "../../lib/request";
import { Thumbnail3DHandler } from "../thumbnail3D";

const scriptFiles = [
  "/js/3d/three-r137/three.js",
  "/js/3d/three-r137/MTLLoaderr.js",
  "/js/3d/three-r137/OBJLoaderr.js",
  "/js/3d/three-r137/RobloxOrbitControls.js",
];

const isScriptReady = (src) => {
  if (!window.THREE) return false;
  if (src.endsWith("/three.js")) return true;
  if (src.endsWith("/MTLLoaderr.js")) return typeof window.THREE.MTLLoader === "function";
  if (src.endsWith("/OBJLoaderr.js")) return typeof window.THREE.OBJLoader === "function";
  if (src.endsWith("/RobloxOrbitControls.js")) return typeof window.THREE.OrbitControls === "function";
  return false;
};

const loadScript = (src) => new Promise((resolve, reject) => {
  if (isScriptReady(src)) return resolve();
  let existing = document.querySelector('script[data-relux3d="' + src + '"]');
  if (existing?.dataset.failed === "true" || (existing?.dataset.loaded === "true" && !isScriptReady(src))) {
    existing.remove();
    existing = null;
  }
  if (isScriptReady(src)) return resolve();
  const script = existing || document.createElement("script");
  const done = () => {
    script.dataset.loaded = "true";
    delete script.dataset.failed;
    resolve();
  };
  const fail = () => {
    script.dataset.failed = "true";
    reject(new Error("Could not load " + src));
  };
  script.addEventListener("load", done, { once: true });
  script.addEventListener("error", fail, { once: true });
  if (!existing) {
    script.src = src;
    script.async = false;
    script.dataset.relux3d = src;
    document.head.appendChild(script);
  }
});

const PlayerImage3D = ({ userId, fallbackUrl, name }) => {
  const hostRef = useRef(null);
  const handlerRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const host = hostRef.current;

    const renderAvatar = async () => {
      if (!userId || !host) return;
      try {
        for (const src of scriptFiles) await loadScript(src);
        if (cancelled || !window.THREE) return;

        let entry = null;
        for (let attempt = 0; attempt < 10 && !entry; attempt++) {
          const entries = await multiGetUserThumbnails3D({ userIds: [userId], size: "420x420", format: "png" });
          entry = entries?.find(item => Number(item.targetId) === Number(userId) && item.state === "Completed" && item.imageUrl);
          if (!entry && attempt < 9) {
            await new Promise(resolve => setTimeout(resolve, 1000));
          }
          if (cancelled) return;
        }
        if (!entry?.imageUrl) return;

        const response = await fetch(entry.imageUrl.startsWith("http") ? entry.imageUrl : getBaseUrl() + entry.imageUrl);
        if (!response.ok) throw new Error("3D avatar data could not be loaded");
        const thumbnailData = await response.json();
        if (cancelled) return;

        const handler = new Thumbnail3DHandler();
        handlerRef.current = handler;
        await handler.LoadThumbnail(thumbnailData, host, (value) => {
          if (!cancelled) setReady(value);
        });
      } catch (error) {
        console.warn("Relux 3D avatar preview unavailable; showing the standard avatar image.", error);
      }
    };

    renderAvatar();
    return () => {
      cancelled = true;
      if (handlerRef.current) {
        handlerRef.current.Dispose();
        handlerRef.current = null;
      }
    };
  }, [userId]);

  return <div style={{ width: "100%", maxWidth: 420, minHeight: 352, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
    {!ready && <div style={{ width: "100%" }}><PlayerImage url={fallbackUrl} id={userId} name={name} /></div>}
    <div ref={hostRef} aria-label="3D avatar preview" style={{ width: 352, height: 352, maxWidth: "100%", display: ready ? "block" : "none" }} />
  </div>;
};

export default PlayerImage3D;
