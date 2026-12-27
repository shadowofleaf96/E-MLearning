import React from 'react';
import Link from 'next/link';

interface LegalPageLayoutProps {
  title: string;
  subtitle?: string;
  lastUpdated?: string;
  children: React.ReactNode;
}

export default function LegalPageLayout({
  title,
  subtitle,
  lastUpdated,
  children,
}: LegalPageLayoutProps) {
  return (
    <div className="bg-surface-bg text-on-surface font-body-md">
      <section className="bg-surface-card border-b border-border-subtle py-10 px-4 md:px-10">
        <div className="max-w-4xl mx-auto">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-on-surface-variant mb-4 text-sm"
          >
            <Link href="/" className="hover:text-secondary transition-colors">
              Home
            </Link>
            <span className="material-symbols-outlined text-[16px]">
              chevron_right
            </span>
            <span className="text-on-surface font-semibold">{title}</span>
          </nav>
          <h1 className="font-display-lg text-3xl md:text-4xl font-bold text-on-surface">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-3 text-base text-on-surface-variant max-w-2xl">
              {subtitle}
            </p>
          )}
          {lastUpdated && (
            <p className="mt-2 text-sm text-on-surface-variant">
              Last updated: {lastUpdated}
            </p>
          )}
        </div>
      </section>

      <section className="max-w-4xl mx-auto w-full px-4 md:px-10 py-10">
        <div className="bg-surface-card border border-border-subtle rounded-2xl p-6 md:p-10 shadow-xs space-y-6 text-on-surface-variant leading-relaxed">
          {children}
        </div>
      </section>
    </div>
  );
}
