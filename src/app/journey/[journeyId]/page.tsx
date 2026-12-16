import React from 'react';
import { notFound } from 'next/navigation';
import { CAREER_JOURNEYS, getJourneyById } from '@/data/journeys';
import { getLevelById } from '@/data/curriculum';
import { Level } from '@/types/curriculum';
import { JourneyMapClient } from '@/components/JourneyMapClient';

export function generateStaticParams() {
  return CAREER_JOURNEYS.map((j) => ({ journeyId: j.id }));
}

export default function JourneyDetailPage({ params }: { params: { journeyId: string } }) {
  const journey = getJourneyById(params.journeyId);
  if (!journey) notFound();

  const resolvedChapters = journey.chapters.map((ch) => ({
    chapterId: ch.id,
    levels: ch.levelIds
      .map((id) => getLevelById(id))
      .filter((l): l is Level => Boolean(l)),
  }));

  return <JourneyMapClient journey={journey} resolvedChapters={resolvedChapters} />;
}
