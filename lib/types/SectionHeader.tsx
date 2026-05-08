'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';

interface SectionHeaderProps {
  title: string;
  href?: string;
}

export function SectionHeader({ title, href }: SectionHeaderProps) {
  return (
    <div className="flex items-center justify-between mb-6 px-4 md:px-12">
      <h2 className="text-xl md:text-2xl font-bold text-[var(--text-primary)] tracking-tight">
        {title}
      </h2>
      {href && (
        <Link href={href} className="text-sm font-semibold text-[var(--accent-primary)] hover:underline">
          View All
        </Link>
      )}
    </div>
  );
}