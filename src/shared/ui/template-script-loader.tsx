"use client";

import { useEffect } from "react";

type TemplateScriptLoaderProps = {
  scripts: string[];
};

export function TemplateScriptLoader({ scripts }: TemplateScriptLoaderProps) {
  useEffect(() => {
    let canceled = false;

    const loadScript = async (src: string) => {
      if (document.querySelector(`script[data-template-script="${src}"]`)) {
        return;
      }

      await new Promise<void>((resolve) => {
        const script = document.createElement("script");
        script.src = src;
        script.async = false;
        script.defer = true;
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

    const start = () => {
      void boot();
    };

    if (document.readyState === "complete") {
      start();
    } else {
      window.addEventListener("load", start, { once: true });
    }

    return () => {
      canceled = true;
      window.removeEventListener("load", start);
    };
  }, [scripts]);

  return null;
}
