'use client';

import React from 'react';
import LegalPageLayout from '../components/LegalPageLayout';

export default function PrivacyPage() {
  return (
    <LegalPageLayout
      title="Privacy Policy"
      subtitle="How Lumina Learning collects, uses, and protects your personal data."
      lastUpdated="June 2026"
    >
      <div>
        <h2 className="font-headline-md text-xl md:text-2xl font-bold mb-2 text-on-surface">
          1. Information We Collect
        </h2>
        <p>
          We collect information that you provide directly to us, including when
          you create an account, update your profile, use our interactive
          learning tools, or communicate with us.
        </p>
      </div>

      <div>
        <h2 className="font-headline-md text-xl md:text-2xl font-bold mb-2 text-on-surface">
          2. How We Use Information
        </h2>
        <p>
          We use the information we collect to provide, maintain, and improve
          our services, including delivering personalized learning paths,
          issuing certificates, and calculating XP and streaks.
        </p>
      </div>

      <div>
        <h2 className="font-headline-md text-xl md:text-2xl font-bold mb-2 text-on-surface">
          3. Contact Us
        </h2>
        <p>
          If you have any questions about this Privacy Policy, please contact us
          at{' '}
          <a
            href="mailto:privacy@luminalearning.com"
            className="text-secondary hover:underline font-medium"
          >
            privacy@luminalearning.com
          </a>
          .
        </p>
      </div>
    </LegalPageLayout>
  );
}
