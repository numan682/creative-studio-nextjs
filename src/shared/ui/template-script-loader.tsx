"use client";

import { useEffect, useRef } from "react";

type TemplateScriptLoaderProps = {
  scripts: string[];
};

export function TemplateScriptLoader({ scripts }: TemplateScriptLoaderProps) {
  const hasBootedRef = useRef(false);

  useEffect(() => {
    if (hasBootedRef.current) {
      return;
    }

    hasBootedRef.current = true;

    let canceled = false;
    const pageAlreadyLoaded = document.readyState === "complete";

    const loadScript = async (src: string) => {
      if (document.querySelector(`script[data-template-script="${src}"]`)) {
        return;
      }

      await new Promise<void>((resolve) => {
        const script = document.createElement("script");
        script.src = src;
        script.async = false;
        script.dataset.templateScript = src;
        script.onload = () => resolve();
        script.onerror = () => resolve();
        document.body.appendChild(script);
      });
    };

    const boot = async () => {
      for (const src of scripts) {
        if (canceled) {
          return;
        }
        await loadScript(src);
      }
    };

    void boot().then(() => {
      if (canceled) {
        return;
      }

      // Theme scripts bind critical init logic on `window.load`.
      // If scripts are attached after the real load event, replay it once.
      if (pageAlreadyLoaded) {
        window.dispatchEvent(new Event("load"));
      }

      window.dispatchEvent(new Event("resize"));
    });

    return () => {
      canceled = true;
    };
  }, [scripts]);

  return null;
}
