import React from 'react';
import { PresentationReading } from '@/lib/liturgy/service';
import { ResponsorialPsalm } from './ResponsorialPsalm';

interface PsalmSectionProps {
  reading: PresentationReading;
}

export function PsalmSection({ reading }: PsalmSectionProps) {
  return <ResponsorialPsalm reading={reading} />;
}
