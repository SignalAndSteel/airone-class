"use client";

import { SearchField, Tabs } from "@heroui/react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

/** Read and write list filters in the URL, so a filtered view can be linked and reloaded. */
export function useUrlState(defaults: Record<string, string>) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const get = (key: string) => params.get(key) ?? defaults[key] ?? "";
  const set = (patch: Record<string, string>) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (!v || v === defaults[k]) next.delete(k);
      else next.set(k, v);
    }
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };
  return { get, set };
}

export function FilterTabs({ tabs, selected, onChange, label }: { tabs: { id: string; label: string }[]; selected: string; onChange: (id: string) => void; label: string }) {
  return (
    <Tabs selectedKey={selected} onSelectionChange={(k) => onChange(String(k))} className="w-full max-w-full overflow-x-auto sm:w-auto">
      <Tabs.ListContainer>
        <Tabs.List aria-label={label} className="w-max">
          {tabs.map((t) => (
            <Tabs.Tab key={t.id} id={t.id} className="px-3.5 text-[13px] whitespace-nowrap">
              {t.label}
              <Tabs.Indicator />
            </Tabs.Tab>
          ))}
        </Tabs.List>
      </Tabs.ListContainer>
    </Tabs>
  );
}

/** Search box that waits for typing to pause before updating the list. */
export function Search({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  const [text, setText] = useState(value);
  // Follow the URL when it changes from outside (tab switch, back button).
  const [seen, setSeen] = useState(value);
  if (value !== seen) {
    setSeen(value);
    setText(value);
  }
  useEffect(() => {
    if (text === value) return;
    const t = setTimeout(() => onChange(text.trim()), 300);
    return () => clearTimeout(t);
  }, [text, value, onChange]);
  return (
    <SearchField aria-label={placeholder} value={text} onChange={setText} className="w-full sm:w-72">
      <SearchField.Group>
        <SearchField.SearchIcon />
        <SearchField.Input placeholder={placeholder} />
        <SearchField.ClearButton />
      </SearchField.Group>
    </SearchField>
  );
}
