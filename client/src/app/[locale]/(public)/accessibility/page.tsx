'use client';

import React from 'react';
import LegalPageLayout from '../components/LegalPageLayout';

export default function AccessibilityPage() {
  return (
    <LegalPageLayout
      title="Accessibility Statement"
      subtitle="Our commitment to building an inclusive, accessible learning experience for every learner."
    >
      <p>
        Lumina Learning is committed to ensuring digital accessibility for
        people with disabilities. We are continually improving the user
        experience for everyone, and applying the relevant accessibility
        standards.
      </p>

      <div>
        <h2 className="font-headline-md text-xl md:text-2xl font-bold mb-2 text-on-surface">
          Conformance Status
        </h2>
        <p>
          The Web Content Accessibility Guidelines (WCAG) defines requirements
          for designers and developers to improve accessibility for people with
          disabilities. We strive to meet WCAG 2.1 level AA conformance across
          course players, assessments, navigation, and dashboards.
        </p>
      </div>

      <div>
        <h2 className="font-headline-md text-xl md:text-2xl font-bold mb-2 text-on-surface">
          Accessibility Measures
        </h2>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>Full keyboard navigation across menus, modals, and players.</li>
          <li>
            High-contrast typography and support for right-to-left (RTL)
            layouts.
          </li>
          <li>
            Semantic landmarks and ARIA labels for screen-reader compatibility.
          </li>
        </ul>
      </div>

      <div>
        <h2 className="font-headline-md text-xl md:text-2xl font-bold mb-2 text-on-surface">
          Feedback
        </h2>
        <p>
          We welcome your feedback on the accessibility of Lumina Learning.
          Please let us know if you encounter accessibility barriers at{' '}
          <a
            href="mailto:accessibility@luminalearning.com"
            className="text-secondary hover:underline font-medium"
          >
            accessibility@luminalearning.com
          </a>
          .
        </p>
      </div>
    </LegalPageLayout>
  );
}
