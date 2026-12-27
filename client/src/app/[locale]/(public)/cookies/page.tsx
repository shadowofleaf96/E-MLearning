'use client';

import React from 'react';
import LegalPageLayout from '../components/LegalPageLayout';

export default function CookiesPage() {
  return (
    <LegalPageLayout
      title="Cookie Policy"
      subtitle="Details about the essential and functional cookies used across our platform."
      lastUpdated="June 2026"
    >
      <div>
        <h2 className="font-headline-md text-xl md:text-2xl font-bold mb-2 text-on-surface">
          1. What Are Cookies?
        </h2>
        <p>
          Cookies are small text files stored on your device when you visit our
          platform. We use them to enhance security and provide a seamless
          learning experience.
        </p>
      </div>

      <div>
        <h2 className="font-headline-md text-xl md:text-2xl font-bold mb-2 text-on-surface">
          2. How We Use Them
        </h2>
        <p>
          We use essential cookies to keep you logged in and functional cookies
          to remember your language, theme preferences (such as dark mode in the
          code editor), and tenant workspace settings.
        </p>
      </div>
    </LegalPageLayout>
  );
}
