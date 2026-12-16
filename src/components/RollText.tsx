import React from 'react';

interface RollTextProps {
  text: string;
  className?: string;
}

/**
 * Character-by-character wave roll matching workprince.com `.roll` / `.roll__w` / `.roll__c`.
 */
export const RollText: React.FC<RollTextProps> = ({ text, className = '' }) => {
  const words = text.split(' ');
  const totalChars = text.replace(/\s/g, '').length;
  let globalIdx = 0;

  return (
    <span className={`roll ${className}`.trim()}>
      {words.map((word, wIdx) => (
        <React.Fragment key={`${word}-${wIdx}`}>
          <span className="roll__w">
            {Array.from(word).map((ch, cIdx) => {
              const i = globalIdx++;
              return (
                <span
                  key={`${ch}-${cIdx}`}
                  className="roll__c"
                  style={
                    {
                      '--i': i,
                      '--n': totalChars,
                    } as React.CSSProperties
                  }
                >
                  {ch}
                </span>
              );
            })}
          </span>
          {wIdx < words.length - 1 ? ' ' : null}
        </React.Fragment>
      ))}
    </span>
  );
};
