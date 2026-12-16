'use client';

import React from 'react';

interface LoginSidebarProps {
  heading?: string;
  subheading?: string;
}

export default function LoginSidebar({
  heading = 'One system for every branch',
  subheading = 'Manage your repair workflow, inventory, and point of sale from a single unified dashboard.',
}: LoginSidebarProps) {
  return (
    <aside
      aria-label="SmartGen platform overview"
      className="relative flex h-full w-full flex-col justify-center overflow-hidden bg-[#038593] px-12 xl:px-24 py-16 select-none"
    >
      {/* Decorative translucent geometric circles */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 h-[480px] w-[480px] rounded-full bg-[#02A9B7] opacity-20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 right-[-80px] h-[400px] w-[400px] rounded-full bg-[#89D0D6] opacity-10"
      />

      {/* Brand Messaging */}
      <div className="relative z-10 max-w-[460px]">
        <h2 className="text-[32px] font-bold leading-[40px] tracking-[-0.01em] text-[#FCFDFE]">
          {heading}
        </h2>
        <p className="mt-4 max-w-[400px] text-[16px] font-normal leading-[24px] text-[#D9E7E8]">
          {subheading}
        </p>
      </div>
    </aside>
  );
}
