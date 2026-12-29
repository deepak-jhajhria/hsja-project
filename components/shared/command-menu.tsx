"use client";

import { Command } from "cmdk";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

type CommandOption = { label: string; value: string; onSelect: () => void };
type CommandGroup = { heading: string; items: CommandOption[] };

export function CommandMenu({
  open,
  onOpenChange,
  groups,
  placeholder = "Search pages, actions and records...",
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groups: CommandGroup[];
  placeholder?: string;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="overflow-hidden p-0 sm:max-w-xl">
        <DialogTitle className="sr-only">Quick search</DialogTitle>
        <DialogDescription className="sr-only">Search and run an available action.</DialogDescription>
        <Command className="w-full" shouldFilter>
          <Command.Input placeholder={placeholder} className="h-12 w-full border-b bg-transparent px-4 text-sm outline-none placeholder:text-muted-foreground" />
          <Command.List className="max-h-[min(60vh,420px)] overflow-y-auto p-2">
            <Command.Empty className="p-6 text-center text-sm text-muted-foreground">No results found.</Command.Empty>
            {groups.map((group) => (
              <Command.Group key={group.heading} heading={group.heading} className="mb-2 text-xs text-muted-foreground [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:font-semibold">
                {group.items.map((item) => (
                  <Command.Item
                    key={item.value}
                    value={`${item.label} ${item.value}`}
                    onSelect={() => { item.onSelect(); onOpenChange(false); }}
                    className="cursor-pointer rounded-md px-3 py-2 text-sm text-foreground aria-selected:bg-accent aria-selected:text-accent-foreground"
                  >
                    {item.label}
                  </Command.Item>
                ))}
              </Command.Group>
            ))}
          </Command.List>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
