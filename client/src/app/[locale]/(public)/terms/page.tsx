'use client';

import React from 'react';
import LegalPageLayout from '../components/LegalPageLayout';

export default function TermsPage() {
  return (
    <LegalPageLayout
      title="Terms of Service"
      subtitle="The rules and guidelines governing your use of Lumina Learning."
      lastUpdated="June 2026"
    >
      <div>
        <h2 className="font-headline-md text-xl md:text-2xl font-bold mb-2 text-on-surface">
          1. Acceptance of Terms
        </h2>
        <p>
          By accessing or using our learning platform, you agree to be bound by
          these Terms of Service and all applicable laws and regulations.
        </p>
      </div>

      <div>
        <h2 className="font-headline-md text-xl md:text-2xl font-bold mb-2 text-on-surface">
          2. User Accounts
        </h2>
        <p>
          You must create an account to access our professional courses. You are
          responsible for safeguarding your account credentials and all activity
          performed under your account.
        </p>
      </div>

      <div>
        <h2 className="font-headline-md text-xl md:text-2xl font-bold mb-2 text-on-surface">
          3. Content and Intellectual Property
        </h2>
        <p>
          All courses, coding challenges, and materials provided on the platform
          are the intellectual property of Lumina Learning or our educational
          partners and may not be redistributed without permission.
        </p>
      </div>
    </LegalPageLayout>
  );
}
