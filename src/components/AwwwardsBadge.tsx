import React from 'react';
import { useCms } from '../context/CmsContext';

export const AwwwardsBadge: React.FC = () => {
  const { content } = useCms();
  if (!content.branding.showAwwwardsBadge) return null;

  return (
    <a
      id="awwwards"
      className="awwwards-badge"
      href={content.branding.awwwardsUrl || 'https://www.awwwards.com/'}
      target="_blank"
      rel="noreferrer"
      aria-label="Awwwards Nominee"
      data-cursor="open"
      data-cms-path="branding.awwwardsUrl"
    >
      <span className="awwwards-w">W.</span>
      <span className="awwwards-nominee">Nominee</span>
    </a>
  );
};
