"use client";

import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { useLocale } from "@/i18n/LocaleProvider";
import { getLocaleInfo } from "@/i18n/config";

export const LocaleSwitcher = () => {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  const nextLocale = getLocaleInfo(locale).switchTo;
  const { label, flag } = getLocaleInfo(nextLocale);

  const switchLocale = () => {
    router.push(pathname.replace(`/${locale}`, `/${nextLocale}`));
  };

  return (
    <button
      onClick={switchLocale}
      aria-label={`Switch to ${label}`}
      title={`Switch to ${label}`}
      className="cursor-pointer rounded-md px-2 py-1.5 transition-colors duration-200 hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none dark:hover:bg-slate-800"
    >
      <Image
        src={flag}
        alt={label}
        width={24}
        height={16}
        className="rounded-sm"
        style={{ width: 24, height: 16 }}
      />
    </button>
  );
};
