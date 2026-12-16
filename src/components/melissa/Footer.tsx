import { melissa } from "@/data/melissa";

/** Her class in the call number, as the heading of her authority record ends. */
const classNumber = "020.92";

/** The foot of her page, signed like a library authority record. */
export const Footer = () => (
  <footer className="border-mel-line border-t">
    <div className="font-mel-mono text-mel-muted mx-auto max-w-[1160px] px-5 py-6 text-[13px] md:px-8">
      <p>
        {melissa.authorityHeading} — {classNumber}
      </p>
    </div>
  </footer>
);
