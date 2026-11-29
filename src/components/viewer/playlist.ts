import { create } from 'zustand';

export type GameViewerPlaylistEntry = {
  sgf: string;
  title: string;
};

type GameViewerPlaylistState = {
  entries: readonly GameViewerPlaylistEntry[];
};

export const useGameViewerPlaylist = create<GameViewerPlaylistState>(() => ({ entries: [] }));
