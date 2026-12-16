import type { MelissaLocale } from "@/types";
import { melissa } from "@/data/melissa";
import { getDictionary } from "@/i18n/getDictionary";
import { melissaClickTarget } from "@/lib/analytics/clickTarget";
import { CopyEmailButton } from "./CopyEmailButton";
import { SectionBand } from "./SectionBand";
import { SectionHeader } from "./SectionHeader";

interface CirculationDeskProps {
  locale: MelissaLocale;
}

const row = "border-mel-rule border-b py-2.5";
const link =
  "text-mel-accent focus-visible:outline-mel-accent rounded-xs underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2";

/**
 * 006 · Circulation desk: how to reach her, on a library's date-due slip,
 * stamped with her status.
 */
export const CirculationDesk = ({ locale }: CirculationDeskProps) => {
  const { contact, header, status } = getDictionary("melissa", locale);
  const { email, linkedin, instagram } = melissa.contact;

  return (
    <SectionBand id="contact" labelledBy="contact-title">
      <div className="flex flex-wrap items-center gap-x-12 gap-y-2">
        <div className="min-w-0 flex-[1_1_360px]">
          <SectionHeader
            id="contact-title"
            kicker={contact.kicker}
            title={contact.title}
            intro={contact.intro}
          />
        </div>

        <div className="bg-mel-slip border-mel-line relative flex min-w-0 flex-[1_1_420px] flex-col rounded-md border px-5 py-6 shadow-[0_2px_0_var(--mel-line)] md:px-7">
          <p className="font-mel-mono text-mel-muted mb-3 text-xs tracking-[0.08em]">
            {contact.slip} · {header.logoCallNumber}
          </p>
          <dl className="font-mel-mono grid grid-cols-[auto_1fr] gap-x-4 text-sm sm:grid-cols-[120px_1fr] sm:gap-x-0">
            <dt className={`${row} text-mel-muted`}>{contact.email}</dt>
            <dd
              className={`${row} flex flex-wrap items-center gap-x-2 break-all`}
            >
              <a
                href={`mailto:${email}`}
                data-click-target={melissaClickTarget.contact("email")}
                className={link}
              >
                {email}
              </a>
              <CopyEmailButton
                email={email}
                copy={contact.copyEmail}
                copied={contact.emailCopied}
              />
            </dd>
            <dt className={`${row} text-mel-muted`}>{contact.linkedin}</dt>
            <dd className={row}>
              <a
                href={linkedin.url}
                target="_blank"
                rel="noopener noreferrer"
                data-click-target={melissaClickTarget.contact("linkedin")}
                className={link}
              >
                {linkedin.handle}
              </a>
            </dd>
            <dt className={`${row} text-mel-muted`}>{contact.instagram}</dt>
            <dd className={row}>
              <a
                href={instagram.url}
                target="_blank"
                rel="noopener noreferrer"
                data-click-target={melissaClickTarget.contact("instagram")}
                className={link}
              >
                {instagram.handle}
              </a>
            </dd>
          </dl>
          <span
            data-stamp
            aria-hidden="true"
            className="border-mel-accent text-mel-accent font-mel-mono mt-5 -rotate-[8deg] self-end rounded border-2 px-3 py-1.5 text-[13px] font-medium tracking-[0.1em] opacity-85 md:absolute md:right-6 md:bottom-5 md:mt-0"
          >
            {status.stamp[melissa.status.kind]}
          </span>
        </div>
      </div>
    </SectionBand>
  );
};
