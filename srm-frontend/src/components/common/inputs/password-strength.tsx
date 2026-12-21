'use client';

import React from 'react';
import { Check, Circle } from 'lucide-react';
import { evaluatePasswordRules } from '@/lib/auth/registerSchema';

interface PasswordStrengthProps {
  password: string;
  showChecklist?: boolean;
  caption?: string;
}

export function PasswordStrength({
  password,
  showChecklist = false,
  caption = 'At least 8 characters with a number and a symbol',
}: PasswordStrengthProps) {
  const rules = evaluatePasswordRules(password);
  const strength = rules.score;

  if (!password && !showChecklist) return null;

  const getSegmentColor = (level: number) => {
    if (!password || level > strength) return 'bg-[#D9E7E8]';
    if (strength <= 1) return 'bg-[#EF4444]';
    if (strength === 2) return 'bg-[#F59E0B]';
    if (strength === 3) return 'bg-[#02A9B7]';
    return 'bg-[#038593]';
  };

  const checklistItems = [
    { key: 'minLength', label: 'At least 8 characters', met: rules.minLength },
    { key: 'hasLetter', label: 'Contains a letter', met: rules.hasLetter },
    { key: 'hasNumber', label: 'Contains a number', met: rules.hasNumber },
    { key: 'hasSymbol', label: 'Contains a symbol', met: rules.hasSymbol },
  ];

  return (
    <div className="mt-2.5">
      <div className="flex gap-1.5" aria-hidden="true">
        {[1, 2, 3, 4].map((level) => (
          <div
            key={level}
            className={`h-1 flex-1 rounded-full transition-colors ${getSegmentColor(level)}`}
          />
        ))}
      </div>

      {showChecklist && (
        <>
          <p className="mt-1.5 text-[11px] leading-[16px] text-[#656062]">{caption}</p>
          {password.length > 0 && (
            <ul
              aria-label="Password requirements"
              className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] leading-[16px]"
            >
              {checklistItems.map((item) => (
                <li
                  key={item.key}
                  className={`flex items-center gap-1.5 transition-colors ${
                    item.met ? 'text-[#038593] font-medium' : 'text-[#656062]'
                  }`}
                >
                  {item.met ? (
                    <Check className="h-3 w-3 shrink-0 text-[#02A9B7]" aria-hidden="true" />
                  ) : (
                    <Circle className="h-3 w-3 shrink-0 text-[#9CA3AF]" aria-hidden="true" />
                  )}
                  <span>{item.label}</span>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
