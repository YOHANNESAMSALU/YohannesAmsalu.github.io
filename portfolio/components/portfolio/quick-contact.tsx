"use client";
import { useEffect, useRef, useState } from "react";
import { MessageCircle, Send, X, ArrowUpRight } from "lucide-react";
import Link from "next/link";
export function QuickContact({
  telegram,
  whatsapp,
}: {
  telegram: string;
  whatsapp: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    function close(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    }
    function outside(e: PointerEvent) {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    }
    if (open) {
      document.addEventListener("keydown", close);
      document.addEventListener("pointerdown", outside);
    }
    return () => {
      document.removeEventListener("keydown", close);
      document.removeEventListener("pointerdown", outside);
    };
  }, [open]);
  return (
    <div className="quick-contact" ref={ref}>
      <div className={`quick-panel ${open ? "quick-panel-open" : ""}`} id="quick-panel" inert={!open}>
          <span className="eyebrow">A conversation starts here</span>
          <h3>Have something in mind?</h3>
          <p>Tell me about your next project.</p>
          {telegram && (
            <a
              href={`https://t.me/${telegram.replace(/^@/, "")}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Send size={20} /> Telegram <ArrowUpRight size={16} />
            </a>
          )}
          {whatsapp && (
            <a
              href={`https://wa.me/${whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent("Hi Yohannes! I’d like to discuss a project.")}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle size={20} /> WhatsApp <ArrowUpRight size={16} />
            </a>
          )}
          <Link href="/contact" onClick={() => setOpen(false)}>
            Send a message <ArrowUpRight size={16} />
          </Link>
        </div>
      <button
        ref={trigger}
        className="quick-trigger"
        aria-label={open ? "Close quick contact" : "Open quick contact"}
        aria-controls="quick-panel"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {open ? <X size={22} /> : <MessageCircle size={22} />}
        <span>Let’s talk</span>
        <i />
      </button>
    </div>
  );
}

