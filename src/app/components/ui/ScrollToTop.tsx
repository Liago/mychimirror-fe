"use client";

import { useEffect, useState } from "react";

import { useI18n } from "@/components/i18n/I18nProvider";

const SCROLL_THRESHOLD = 300;

const ScrollToTop = () => {
  const { t } = useI18n();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > SCROLL_THRESHOLD);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleClick = () => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  };

  // Sopra il pulsante delle preferenze cookie di iubenda, che sta in basso a destra
  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={t.common.backToTop}
      className={`fixed bottom-[76px] right-4 z-40 flex h-11 w-11 items-center justify-center rounded border border-bordo bg-white text-vinaccia transition-[opacity,background-color,color] duration-200 hover:bg-vinaccia hover:text-white ${
        visible ? "opacity-100" : "invisible opacity-0"
      }`}
    >
      <svg
        aria-hidden="true"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polyline points="18 15 12 9 6 15" />
      </svg>
    </button>
  );
};

export default ScrollToTop;
