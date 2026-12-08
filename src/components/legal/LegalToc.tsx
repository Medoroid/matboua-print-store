"use client";
import { useEffect, useState } from "react";

export type TocItem = { id: string; title: string };

export function LegalToc({ items, className = "" }: { items: TocItem[]; className?: string }) {
  const [active, setActive] = useState(items[0]?.id || "");
  const signature = items.map((item) => item.id).join("|");

  useEffect(() => {
    const elements = signature
      .split("|")
      .map((id) => document.getElementById(id))
      .filter((element): element is HTMLElement => Boolean(element));
    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible?.target.id) setActive(visible.target.id);
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: [0, 1] },
    );
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [signature]);

  return (
    <nav className={`legal-toc ${className}`} aria-label="فهرس الصفحة">
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <a href={`#${item.id}`} className={active === item.id ? "is-active" : undefined}>
              {item.title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
