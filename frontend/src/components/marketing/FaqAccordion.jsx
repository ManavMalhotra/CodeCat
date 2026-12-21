"use client";

import React, { useState } from "react";
import { Plus } from "lucide-react";

export default function FaqAccordion({ items = [], defaultOpenId = null }) {
  const [openId, setOpenId] = useState(defaultOpenId);

  return (
    <div className="divide-y divide-[#1f1b18]/10 border-y border-[#1f1b18]/10">
      {items.map((item) => {
        const isOpen = openId === item.id;
        const panelId = `faq-panel-${item.id}`;
        const buttonId = `faq-trigger-${item.id}`;

        return (
          <div key={item.id}>
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenId(isOpen ? null : item.id)}
                className="w-full min-h-[56px] py-4 flex items-center justify-between gap-4 text-left font-display text-[17px] sm:text-[18px] font-semibold tracking-[-0.015em] leading-[1.35] text-[#1f1b18] hover:text-brand-700 transition-colors rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
              >
                <span>{item.question}</span>
                <Plus
                  className={`w-5 h-5 shrink-0 text-[#5c4d40] transition-transform duration-200 ${
                    isOpen ? "rotate-45 text-brand-700" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              aria-hidden={!isOpen}
              className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <p className="pb-5 pr-8 text-[15px] text-[#5c4d40] leading-[1.65] max-w-[65ch]">
                  {item.answer}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
