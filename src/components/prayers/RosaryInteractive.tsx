'use client';

import React, { useState } from 'react';
import {
  MysteryType,
  ROSARY_MYSTERY_SETS,
  CANONICAL_ROSARY_PRAYERS,
  Mystery,
} from '@/lib/prayers/rosary';

interface RosaryInteractiveProps {
  initialMysterySet?: MysteryType;
}

type ViewMode = 'STEPPER' | 'FULL_TEXT';

export function RosaryInteractive({ initialMysterySet = 'JOYFUL' }: RosaryInteractiveProps) {
  const [selectedSetType, setSelectedSetType] = useState<MysteryType>(initialMysterySet);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [viewMode, setViewMode] = useState<ViewMode>('STEPPER');

  // Load saved progress from localStorage on mount
  React.useEffect(() => {
    try {
      const savedSet = localStorage.getItem('credo_rosary_mystery') as MysteryType | null;
      const savedStep = localStorage.getItem('credo_rosary_step');
      if (savedSet && ['JOYFUL', 'SORROWFUL', 'GLORIOUS', 'LUMINOUS'].includes(savedSet)) {
        setSelectedSetType(savedSet);
      }
      if (savedStep !== null) {
        const stepNum = parseInt(savedStep, 10);
        if (!isNaN(stepNum) && stepNum >= 0) {
          setCurrentStepIndex(stepNum);
        }
      }
    } catch {
      // Ignore localStorage errors (e.g. incognito/disabled)
    }
  }, []);

  // Save progress changes to localStorage
  const handleSelectSetType = (type: MysteryType) => {
    setSelectedSetType(type);
    setCurrentStepIndex(0);
    try {
      localStorage.setItem('credo_rosary_mystery', type);
      localStorage.setItem('credo_rosary_step', '0');
    } catch {
      // Ignore
    }
  };

  const handleSetStepIndex = (stepUpdater: (prev: number) => number) => {
    setCurrentStepIndex((prev) => {
      const next = stepUpdater(prev);
      try {
        localStorage.setItem('credo_rosary_step', next.toString());
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const currentSet = ROSARY_MYSTERY_SETS[selectedSetType];

  // Steps structure for the Rosary stepper
  // Intro (Sign of Cross, Apostles Creed, Our Father, 3 Hail Marys, Glory Be)
  // Mystery 1 to 5 (Mystery intro, Our Father, 10 Hail Marys, Glory Be, Fatima)
  // Closing (Hail Holy Queen, Concluding Prayer, Sign of Cross)
  const steps: Array<{
    title: string;
    subtitle?: string;
    mystery?: Mystery;
    prayerTitle: string;
    prayerText: string;
    latinText?: string;
  }> = [
    {
      title: 'Opening Prayer',
      subtitle: 'Begin the Rosary',
      prayerTitle: CANONICAL_ROSARY_PRAYERS.signOfCross.title,
      prayerText: CANONICAL_ROSARY_PRAYERS.signOfCross.text,
      latinText: CANONICAL_ROSARY_PRAYERS.signOfCross.latin,
    },
    {
      title: 'Apostles’ Creed',
      subtitle: 'Profession of Faith',
      prayerTitle: CANONICAL_ROSARY_PRAYERS.apostlesCreed.title,
      prayerText: CANONICAL_ROSARY_PRAYERS.apostlesCreed.text,
    },
    {
      title: 'Our Father',
      subtitle: 'For the intentions of the Holy Father',
      prayerTitle: CANONICAL_ROSARY_PRAYERS.ourFather.title,
      prayerText: CANONICAL_ROSARY_PRAYERS.ourFather.text,
    },
    {
      title: '3 Hail Marys',
      subtitle: 'For the virtues of Faith, Hope, and Charity',
      prayerTitle: CANONICAL_ROSARY_PRAYERS.hailMary.title,
      prayerText: CANONICAL_ROSARY_PRAYERS.hailMary.text,
    },
    {
      title: 'Glory Be',
      subtitle: 'Concluding Opening Prayers',
      prayerTitle: CANONICAL_ROSARY_PRAYERS.gloryBe.title,
      prayerText: CANONICAL_ROSARY_PRAYERS.gloryBe.text,
    },
  ];

  // Append Mysteries 1..5
  currentSet.mysteries.forEach((m) => {
    steps.push({
      title: `${m.number}st Mystery: ${m.title}`.replace('1st Mystery', '1st Mystery').replace('2st', '2nd').replace('3st', '3rd').replace('4st', '4th').replace('5st', '5th'),
      subtitle: `Fruit of the Mystery: ${m.fruit} | ${m.scriptureRef}`,
      mystery: m,
      prayerTitle: 'Our Father & 10 Hail Marys',
      prayerText: `${m.meditation}\n\n" ${m.scriptureText} "\n\n1. Our Father...\n2. 10 Hail Marys...\n3. Glory Be...\n4. Fatima Prayer: ${CANONICAL_ROSARY_PRAYERS.fatimaPrayer.text}`,
    });
  });

  // Closing steps
  steps.push(
    {
      title: 'Hail, Holy Queen',
      subtitle: 'Salve Regina',
      prayerTitle: CANONICAL_ROSARY_PRAYERS.hailHolyQueen.title,
      prayerText: CANONICAL_ROSARY_PRAYERS.hailHolyQueen.text,
    },
    {
      title: 'Concluding Prayer',
      subtitle: 'Final Blessing',
      prayerTitle: CANONICAL_ROSARY_PRAYERS.concludingPrayer.title,
      prayerText: CANONICAL_ROSARY_PRAYERS.concludingPrayer.text,
    },
    {
      title: 'Sign of the Cross',
      subtitle: 'In the name of the Father, and of the Son, and of the Holy Spirit',
      prayerTitle: CANONICAL_ROSARY_PRAYERS.signOfCross.title,
      prayerText: CANONICAL_ROSARY_PRAYERS.signOfCross.text,
    }
  );

  const currentStep = steps[currentStepIndex] || steps[0];

  return (
    <section className="rosary-container" style={{ width: '100%' }}>
      {/* Mystery Set Selection Header */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.75rem',
          justifyContent: 'center',
          marginBottom: '2rem',
        }}
      >
        {(['JOYFUL', 'SORROWFUL', 'GLORIOUS', 'LUMINOUS'] as MysteryType[]).map((type) => {
          const isSelected = type === selectedSetType;
          return (
            <button
              key={type}
              onClick={() => handleSelectSetType(type)}
              style={{
                padding: '0.625rem 1.25rem',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.875rem',
                fontWeight: 600,
                cursor: 'pointer',
                border: isSelected ? '1px solid var(--color-sacred-gold)' : '1px solid var(--color-border)',
                backgroundColor: isSelected ? 'var(--color-primary)' : 'var(--color-surface)',
                color: isSelected ? '#ffffff' : 'var(--color-text)',
                transition: 'all 0.2s ease',
              }}
            >
              {ROSARY_MYSTERY_SETS[type].title}
            </button>
          );
        })}
      </div>

      {/* Mode Switcher: Step-by-Step vs Full Devotional View */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '1rem',
          marginBottom: '2rem',
          borderBottom: '1px solid var(--color-border)',
          paddingBottom: '1rem',
        }}
      >
        <button
          onClick={() => setViewMode('STEPPER')}
          style={{
            background: 'none',
            border: 'none',
            fontFamily: 'var(--font-sans)',
            fontSize: '0.9375rem',
            fontWeight: viewMode === 'STEPPER' ? 700 : 500,
            color: viewMode === 'STEPPER' ? 'var(--color-sacred-gold)' : 'var(--color-text-muted)',
            cursor: 'pointer',
            borderBottom: viewMode === 'STEPPER' ? '2px solid var(--color-sacred-gold)' : 'none',
            paddingBottom: '0.25rem',
          }}
        >
          Guided Stepper Mode
        </button>
        <button
          onClick={() => setViewMode('FULL_TEXT')}
          style={{
            background: 'none',
            border: 'none',
            fontFamily: 'var(--font-sans)',
            fontSize: '0.9375rem',
            fontWeight: viewMode === 'FULL_TEXT' ? 700 : 500,
            color: viewMode === 'FULL_TEXT' ? 'var(--color-sacred-gold)' : 'var(--color-text-muted)',
            cursor: 'pointer',
            borderBottom: viewMode === 'FULL_TEXT' ? '2px solid var(--color-sacred-gold)' : 'none',
            paddingBottom: '0.25rem',
          }}
        >
          Full Devotional Text View
        </button>
      </div>

      {/* VIEW MODE 1: STEPPER */}
      {viewMode === 'STEPPER' && (
        <div
          style={{
            backgroundColor: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-lg)',
            padding: '2.5rem',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.03)',
            maxWidth: '48rem',
            margin: '0 auto',
          }}
        >
          {/* Progress Indicator */}
          <div style={{ marginBottom: '1.5rem' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '0.8125rem',
                color: 'var(--color-text-muted)',
                marginBottom: '0.5rem',
              }}
            >
              <span>
                Step {currentStepIndex + 1} of {steps.length}
              </span>
              <span>{currentSet.title}</span>
            </div>
            <div
              style={{
                height: '6px',
                width: '100%',
                backgroundColor: 'var(--color-border)',
                borderRadius: '3px',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${((currentStepIndex + 1) / steps.length) * 100}%`,
                  backgroundColor: 'var(--color-sacred-gold)',
                  transition: 'width 0.3s ease',
                }}
              />
            </div>
          </div>

          {/* Current Step Content */}
          <header style={{ marginBottom: '1.5rem' }}>
            <span
              style={{
                fontSize: '0.8125rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: 'var(--color-sacred-gold)',
              }}
            >
              {currentStep.title}
            </span>
            {currentStep.subtitle && (
              <p style={{ fontSize: '0.9375rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>
                {currentStep.subtitle}
              </p>
            )}
          </header>

          {/* Mystery Details Card if on a Mystery Step */}
          {currentStep.mystery && (
            <div
              style={{
                backgroundColor: 'var(--color-surface-elevated)',
                borderLeft: '4px solid var(--color-sacred-gold)',
                padding: '1.25rem',
                borderRadius: 'var(--radius-sm)',
                marginBottom: '1.5rem',
              }}
            >
              <h3
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '1.25rem',
                  fontWeight: 600,
                  color: 'var(--color-primary)',
                  marginBottom: '0.5rem',
                }}
              >
                {currentStep.mystery.number}. {currentStep.mystery.title}
              </h3>
              <p
                style={{
                  fontSize: '0.875rem',
                  color: 'var(--color-sacred-gold)',
                  fontWeight: 600,
                  marginBottom: '0.5rem',
                }}
              >
                Scripture: {currentStep.mystery.scriptureRef} | Fruit: {currentStep.mystery.fruit}
              </p>
              <blockquote
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontStyle: 'italic',
                  fontSize: '1rem',
                  color: 'var(--color-text)',
                  lineHeight: 1.5,
                  margin: '0.5rem 0',
                }}
              >
                &ldquo;{currentStep.mystery.scriptureText}&rdquo;
              </blockquote>
              <p style={{ fontSize: '0.9375rem', color: 'var(--color-text)', lineHeight: 1.6, marginTop: '0.75rem' }}>
                {currentStep.mystery.meditation}
              </p>
            </div>
          )}

          {/* Main Prayer Text */}
          <div style={{ marginBottom: '2rem' }}>
            <h4
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '1.25rem',
                fontWeight: 600,
                color: 'var(--color-primary)',
                marginBottom: '0.75rem',
              }}
            >
              {currentStep.prayerTitle}
            </h4>
            <div
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '1.125rem',
                lineHeight: 1.75,
                color: 'var(--color-text)',
                whiteSpace: 'pre-line',
              }}
            >
              {currentStep.prayerText}
            </div>
          </div>

          {/* Stepper Control Buttons */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingTop: '1.5rem',
              borderTop: '1px solid var(--color-border)',
            }}
          >
            <button
              onClick={() => handleSetStepIndex((prev) => Math.max(0, prev - 1))}
              disabled={currentStepIndex === 0}
              style={{
                padding: '0.625rem 1.25rem',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.875rem',
                fontWeight: 600,
                cursor: currentStepIndex === 0 ? 'not-allowed' : 'pointer',
                border: '1px solid var(--color-border)',
                backgroundColor: 'var(--color-surface)',
                color: currentStepIndex === 0 ? 'var(--color-text-muted)' : 'var(--color-text)',
                opacity: currentStepIndex === 0 ? 0.5 : 1,
              }}
            >
              &larr; Previous Step
            </button>
            <button
              onClick={() => handleSetStepIndex((prev) => Math.min(steps.length - 1, prev + 1))}
              disabled={currentStepIndex === steps.length - 1}
              style={{
                padding: '0.625rem 1.5rem',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.875rem',
                fontWeight: 600,
                cursor: currentStepIndex === steps.length - 1 ? 'not-allowed' : 'pointer',
                border: 'none',
                backgroundColor: 'var(--color-sacred-gold)',
                color: '#ffffff',
                opacity: currentStepIndex === steps.length - 1 ? 0.5 : 1,
              }}
            >
              {currentStepIndex === steps.length - 1 ? 'Completed' : 'Next Step &rarr;'}
            </button>
          </div>
        </div>
      )}

      {/* VIEW MODE 2: FULL DEVOTIONAL TEXT VIEW */}
      {viewMode === 'FULL_TEXT' && (
        <div
          style={{
            backgroundColor: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-lg)',
            padding: '2.5rem',
            maxWidth: '52rem',
            margin: '0 auto',
          }}
        >
          <header style={{ marginBottom: '2rem', textAlign: 'center' }}>
            <h2
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '2rem',
                fontWeight: 700,
                color: 'var(--color-primary)',
                marginBottom: '0.5rem',
              }}
            >
              {currentSet.title} ({currentSet.latinTitle})
            </h2>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9375rem' }}>
              {currentSet.seasonalNotes}
            </p>
          </header>

          {/* Section 1: Standard Opening Prayers */}
          <section style={{ marginBottom: '2.5rem' }}>
            <h3
              style={{
                fontSize: '1.25rem',
                fontWeight: 700,
                color: 'var(--color-sacred-gold)',
                marginBottom: '1rem',
                borderBottom: '1px solid var(--color-border)',
                paddingBottom: '0.5rem',
              }}
            >
              Standard Opening Prayers
            </h3>
            {['signOfCross', 'apostlesCreed', 'ourFather', 'hailMary', 'gloryBe'].map((key) => {
              const prayer = CANONICAL_ROSARY_PRAYERS[key as keyof typeof CANONICAL_ROSARY_PRAYERS];
              return (
                <div key={key} style={{ marginBottom: '1.5rem' }}>
                  <h4
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: '1.125rem',
                      fontWeight: 600,
                      color: 'var(--color-primary)',
                      marginBottom: '0.375rem',
                    }}
                  >
                    {prayer.title}
                  </h4>
                  <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.0625rem', lineHeight: 1.7, color: 'var(--color-text)' }}>
                    {prayer.text}
                  </p>
                </div>
              );
            })}
          </section>

          {/* Section 2: The 5 Mysteries */}
          <section style={{ marginBottom: '2.5rem' }}>
            <h3
              style={{
                fontSize: '1.25rem',
                fontWeight: 700,
                color: 'var(--color-sacred-gold)',
                marginBottom: '1.5rem',
                borderBottom: '1px solid var(--color-border)',
                paddingBottom: '0.5rem',
              }}
            >
              The Five {currentSet.title}
            </h3>
            {currentSet.mysteries.map((m) => (
              <div
                key={m.number}
                style={{
                  marginBottom: '2rem',
                  padding: '1.5rem',
                  backgroundColor: 'var(--color-surface-elevated)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--color-border)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <h4
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: '1.375rem',
                      fontWeight: 700,
                      color: 'var(--color-primary)',
                    }}
                  >
                    {m.number}. {m.title}
                  </h4>
                  <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--color-sacred-gold)' }}>
                    Fruit: {m.fruit}
                  </span>
                </div>
                <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', marginBottom: '0.75rem' }}>
                  Scripture Reference: {m.scriptureRef}
                </p>
                <blockquote
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontStyle: 'italic',
                    fontSize: '1.0625rem',
                    color: 'var(--color-text)',
                    lineHeight: 1.6,
                    borderLeft: '3px solid var(--color-sacred-gold)',
                    paddingLeft: '1rem',
                    margin: '0.75rem 0',
                  }}
                >
                  &ldquo;{m.scriptureText}&rdquo;
                </blockquote>
                <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.0625rem', lineHeight: 1.7, color: 'var(--color-text)', marginTop: '0.75rem' }}>
                  {m.meditation}
                </p>
                <div style={{ marginTop: '1rem', fontSize: '0.875rem', fontStyle: 'italic', color: 'var(--color-text-muted)' }}>
                  Pray: 1 Our Father, 10 Hail Marys, 1 Glory Be, 1 Fatima Prayer (&ldquo;{CANONICAL_ROSARY_PRAYERS.fatimaPrayer.text}&rdquo;)
                </div>
              </div>
            ))}
          </section>

          {/* Section 3: Concluding Prayers */}
          <section>
            <h3
              style={{
                fontSize: '1.25rem',
                fontWeight: 700,
                color: 'var(--color-sacred-gold)',
                marginBottom: '1rem',
                borderBottom: '1px solid var(--color-border)',
                paddingBottom: '0.5rem',
              }}
            >
              Concluding Prayers
            </h3>
            {['hailHolyQueen', 'concludingPrayer', 'signOfCross'].map((key) => {
              const prayer = CANONICAL_ROSARY_PRAYERS[key as keyof typeof CANONICAL_ROSARY_PRAYERS];
              return (
                <div key={key} style={{ marginBottom: '1.5rem' }}>
                  <h4
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: '1.125rem',
                      fontWeight: 600,
                      color: 'var(--color-primary)',
                      marginBottom: '0.375rem',
                    }}
                  >
                    {prayer.title}
                  </h4>
                  <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.0625rem', lineHeight: 1.7, color: 'var(--color-text)', whiteSpace: 'pre-line' }}>
                    {prayer.text}
                  </p>
                </div>
              );
            })}
          </section>
        </div>
      )}
    </section>
  );
}
