"use client";

import { useEffect } from "react";

function removeNetlifyBadge() {
  document
    .querySelectorAll(
      'iframe#nl-badge-frame, iframe[title="Powered by Netlify"], script[src*="/.netlify/scripts/hud"]',
    )
    .forEach((node) => node.remove());
}

/** Netlify Free plan injects a "Powered by Netlify" badge; remove it from the DOM. */
export function HideNetlifyBadge() {
  useEffect(() => {
    removeNetlifyBadge();
    const observer = new MutationObserver(() => removeNetlifyBadge());
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
    });
    return () => observer.disconnect();
  }, []);

  return null;
}
