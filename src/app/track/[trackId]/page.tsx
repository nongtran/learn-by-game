import React from 'react';
import { notFound } from 'next/navigation';
import { TRACKS, getTrackById } from '@/data/tracks';
import { getLevelsByTrack } from '@/data/curriculum';
import { TrackCampaignClient } from '@/components/TrackCampaignClient';

export function generateStaticParams() {
  return TRACKS.map((t) => ({ trackId: t.id }));
}

export default function TrackPage({ params }: { params: { trackId: string } }) {
  const track = getTrackById(params.trackId);
  if (!track) notFound();
  const levels = getLevelsByTrack(track.id);
  return <TrackCampaignClient track={track} levels={levels} />;
}
