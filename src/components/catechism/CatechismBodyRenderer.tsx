import React from 'react';
import { EditorialContentRenderer } from '@/components/ui/EditorialContentRenderer';

interface Props {
  content: string;
}

export function CatechismBodyRenderer({ content }: Props) {
  return <EditorialContentRenderer content={content} />;
}
