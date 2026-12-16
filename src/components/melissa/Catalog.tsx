import type { MelissaLocale } from "@/types";
import { melissa } from "@/data/melissa";
import { getDictionary } from "@/i18n/getDictionary";
import { formatYears, newestFirst } from "./catalogEntries";
import { IndexCard } from "./IndexCard";
import { SectionBand } from "./SectionBand";
import { SectionHeader } from "./SectionHeader";

interface CatalogProps {
  locale: MelissaLocale;
}

/** 002 · Catalog: her posts as index cards, newest first. Unknown years show a placeholder. */
export const Catalog = ({ locale }: CatalogProps) => {
  const { catalog } = getDictionary("melissa", locale);
  const entries = newestFirst(melissa.catalog);

  return (
    <SectionBand id="catalog" labelledBy="catalog-title">
      <SectionHeader
        id="catalog-title"
        kicker={catalog.kicker}
        title={catalog.title}
        intro={catalog.intro}
      />
      {entries.length > 0 && (
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(320px,100%),1fr))] gap-6">
          {entries.map((entry, index) => {
            const text = catalog.entries[entry.id];
            return (
              <li key={entry.id}>
                <IndexCard
                  callNumber={entry.callNumber}
                  subject={text.subject}
                  years={formatYears(entry.years) ?? catalog.yearsPlaceholder}
                  role={text.role}
                  place={text.place}
                  text={text.text}
                  featured={index === 0}
                />
              </li>
            );
          })}
        </ul>
      )}
    </SectionBand>
  );
};
