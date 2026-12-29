"use client";

import { useState } from "react";
import { ActionForm } from "@/components/portal/action-form";
import { Button } from "@/components/ui";
import { homeBlocks, type HomeBlock } from "@/lib/homepage-layout";

const labels: Record<HomeBlock, string> = {
  "quick-links": "Quick links",
  "about-mission": "About and mission",
  journey: "Journey",
  objectives: "Objectives",
  initiatives: "Initiatives",
  impact: "Impact and transparency",
  values: "Values",
  "education-career": "Education and career",
  team: "Team",
  events: "Events",
  news: "News",
  join: "Get involved",
  faq: "FAQs",
};

export function HomepageOrderEditor({ initial }: { initial: HomeBlock[] }) {
  const [order, setOrder] = useState(initial);

  function move(index: number, delta: number) {
    setOrder((previous) => {
      const target = index + delta;
      if (target < 0 || target >= previous.length) return previous;
      const next = [...previous];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  return (
    <ActionForm endpoint="/api/admin/homepage-layout" label="Publish homepage layout">
      <input type="hidden" name="action" value="save" />
      <input type="hidden" name="order" value={order.join("\n")} />
      <p className="text-sm leading-relaxed text-muted-foreground">Arrange visible sections. Hidden sections are not deleted. Hero, contact, header and footer remain available. Changes are public after you publish.</p>

      <ol className="space-y-2">
        {order.map((key, index) => (
          <li key={key} className="flex min-w-0 flex-wrap items-center gap-2 rounded-xl border border-border p-3">
            <span className="min-w-0 flex-1 break-words text-sm font-semibold">{index + 1}. {labels[key]}</span>
            <div className="flex shrink-0 flex-wrap gap-1">
              <Button type="button" variant="outline" size="sm" aria-label={`Move ${labels[key]} up`} disabled={index === 0} onClick={() => move(index, -1)}>Up</Button>
              <Button type="button" variant="outline" size="sm" aria-label={`Move ${labels[key]} down`} disabled={index === order.length - 1} onClick={() => move(index, 1)}>Down</Button>
              <Button type="button" variant="outline" size="sm" onClick={() => setOrder((previous) => previous.filter((item) => item !== key))}>Hide</Button>
            </div>
          </li>
        ))}
      </ol>

      {!order.length ? <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">No optional sections are visible. Hero and contact remain.</p> : null}

      <div className="space-y-2">
        <h2 className="font-semibold">Hidden sections</h2>
        <div className="flex flex-wrap gap-2">
          {homeBlocks.filter((key) => !order.includes(key)).map((key) => (
            <Button key={key} type="button" variant="outline" size="sm" onClick={() => setOrder((previous) => [...previous, key])}>Show {labels[key]}</Button>
          ))}
          {!homeBlocks.some((key) => !order.includes(key)) ? <p className="text-sm text-muted-foreground">All optional sections are visible.</p> : null}
        </div>
      </div>

      <Button type="button" variant="outline" onClick={() => setOrder([...initial])}>Undo unsaved layout edits</Button>
    </ActionForm>
  );
}
