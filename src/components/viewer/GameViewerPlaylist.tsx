'use client';

import { useEffect } from 'react';
import { GameViewerPlaylistEntry, useGameViewerPlaylist } from '@/components/viewer/playlist';

type GameViewerPlaylistProps = {
  entries: readonly GameViewerPlaylistEntry[];
};

export function GameViewerPlaylist({ entries }: GameViewerPlaylistProps) {
  useEffect(() => {
    useGameViewerPlaylist.setState({ entries });
    return () => useGameViewerPlaylist.setState({ entries: [] });
  }, [entries]);

  return null;
}
