'use client';

import React from 'react';
import { Globe, Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useIsMounted } from '@/hooks/useIsMounted';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'si', label: 'සිංහල (Sinhala)' },
  { code: 'ta', label: 'தமிழ் (Tamil)' },
] as const;

export function LanguageSwitcher({ className = '' }: { className?: string }) {
  const { i18n, t } = useTranslation();
  const mounted = useIsMounted();

  const currentLang = mounted ? (i18n.language?.split('-')[0] || 'en') : 'en';
  const ariaLabel = mounted ? t('common.selectLanguage', 'Select language') : 'Select language';

  const handleSelect = (code: string) => {
    void i18n.changeLanguage(code);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={ariaLabel}
          className={`inline-flex h-[40px] w-[40px] sm:h-[44px] sm:w-[44px] items-center justify-center rounded-full text-[#F49423] hover:bg-[#F49423]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7] transition-colors ${className}`}
        >
          <Globe className="h-[22px] w-[22px]" aria-hidden="true" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-48 rounded-xl border border-[#D9E7E8] bg-white p-1.5 shadow-lg"
      >
        {LANGUAGES.map((lang) => {
          const active = currentLang === lang.code;
          return (
            <DropdownMenuItem
              key={lang.code}
              onSelect={() => handleSelect(lang.code)}
              className={`flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-[13px] font-medium transition-colors ${
                active
                  ? 'bg-[#038593]/10 text-[#038593] font-semibold'
                  : 'text-[#656062] hover:bg-[#FCFDFE] hover:text-[#038593]'
              }`}
            >
              <span>{lang.label}</span>
              {active && <Check className="h-4 w-4 text-[#038593]" aria-hidden="true" />}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
