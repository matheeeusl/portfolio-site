"use client";

import { createContext, useContext } from "react";
import type { MatheusLocale } from "@/types";
import { getSite } from "@/i18n/sites";

const LocaleContext = createContext<MatheusLocale>(getSite("matheus").defaultLocale);

interface LocaleProviderProps {
  locale: MatheusLocale;
  children: React.ReactNode;
}

export function LocaleProvider({ locale, children }: LocaleProviderProps) {
  return (
    <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>
  );
}

export function useLocale(): MatheusLocale {
  return useContext(LocaleContext);
}
