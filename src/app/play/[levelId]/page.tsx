import React from 'react';
import { notFound } from 'next/navigation';
import { ALL_LEVELS, getLevelById, getNextLevel } from '@/data/curriculum';
import { getTrackById } from '@/data/tracks';
import { LevelPlayClient } from '@/components/LevelPlayClient';

export function generateStaticParams() {
  return ALL_LEVELS.map((l) => ({ levelId: l.id }));
}

export default function PlayLevelPage({ params }: { params: { levelId: string } }) {
  const level = getLevelById(params.levelId);
  if (!level) notFound();
  const track = getTrackById(level.trackId);
  if (!track) notFound();
  const nextLevel = getNextLevel(level);

  return <LevelPlayClient level={level} track={track} nextLevel={nextLevel} />;
}
