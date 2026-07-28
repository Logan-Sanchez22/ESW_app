import { createContext, ReactNode, useContext, useEffect, useRef, useState } from 'react';

import { useAuth } from '@/context/auth-store';
import { api } from '@/lib/api';

type Task = { id: string; label: string; points: number; frequency: 'Daily' | 'Weekly' };

const INITIAL_TASKS: Task[] = [
  { id: '1', label: 'Bring a refillable water bottle', points: 10, frequency: 'Daily' },
  { id: '2', label: 'Take transit or bike to campus', points: 15, frequency: 'Daily' },
  { id: '3', label: 'Skip single-use cutlery', points: 5, frequency: 'Daily' },
  { id: '4', label: 'Attend a sustainability workshop', points: 30, frequency: 'Weekly' },
  { id: '5', label: 'Recycle correctly for a week', points: 25, frequency: 'Weekly' },
];

export const GRID_SIZE = 14;

type Store = {
  points: number;
  tasks: Task[];
  completed: Record<string, boolean>;
  toggleTask: (id: string) => void;
  gardenTiles: (string | null)[];
  plantFlower: (index: number, emoji: string, cost: number) => boolean;
};

const GardenContext = createContext<Store | null>(null);

export function GardenProvider({ children }: { children: ReactNode }) {
  const { user, token, isGuest } = useAuth();

  const [points, setPoints] = useState(0);
  const [completed, setCompleted] = useState<Record<string, boolean>>({});
  const [gardenTiles, setGardenTiles] = useState<(string | null)[]>(
    Array(GRID_SIZE * GRID_SIZE).fill(null)
  );

  const hydratedForUserId = useRef<number | 'guest' | null>(null);

  // Load this user's saved progress once, whenever a different user/guest session starts.
  useEffect(() => {
    if (!user) {
      // Signed out — reset so a future sign-in (even the same account) re-hydrates fresh.
      hydratedForUserId.current = null;
      setPoints(0);
      setCompleted({});
      setGardenTiles(Array(GRID_SIZE * GRID_SIZE).fill(null));
      return;
    }
    if (hydratedForUserId.current === user.id) return;
    setPoints(user.points);
    setCompleted(user.completedTasks);
    setGardenTiles(user.gardenTiles.length ? user.gardenTiles : Array(GRID_SIZE * GRID_SIZE).fill(null));
    hydratedForUserId.current = user.id;
  }, [user]);

  // Persist to the backend on every change — guests are local-only and never saved.
  useEffect(() => {
    if (isGuest || !token || hydratedForUserId.current === null) return;
    api.saveGarden(token, { points, gardenTiles, completedTasks: completed }).catch((err) => {
      console.warn('Failed to save garden progress:', err);
    });
  }, [points, gardenTiles, completed, isGuest, token]);

  const toggleTask = (id: string) => {
    const task = INITIAL_TASKS.find((t) => t.id === id);
    if (!task) return;
    const wasCompleted = completed[id];
    setCompleted((prev) => ({ ...prev, [id]: !wasCompleted }));
    setPoints((prev) => (wasCompleted ? prev - task.points : prev + task.points));
  };

  const plantFlower = (index: number, emoji: string, cost: number) => {
    if (points < cost || gardenTiles[index]) return false;
    setGardenTiles((prev) => {
      const next = [...prev];
      next[index] = emoji;
      return next;
    });
    setPoints((prev) => prev - cost);
    return true;
  };

  return (
    <GardenContext.Provider
      value={{ points, tasks: INITIAL_TASKS, completed, toggleTask, gardenTiles, plantFlower }}>
      {children}
    </GardenContext.Provider>
  );
}

export function useGardenStore() {
  const ctx = useContext(GardenContext);
  if (!ctx) throw new Error('useGardenStore must be used inside GardenProvider');
  return ctx;
}