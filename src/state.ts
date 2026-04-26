// App state + reducer — ported from Hydra.html.

export type Day = { day: string; ml: number; target: number; hit: boolean };

export type Notify = { wake: string; midday: string; evening: string };

export type AppState = {
  targetMl: number;
  drankMl: number;
  creatineDose: number;
  creatineTaken: boolean;
  streak: number;
  freezeUsed: boolean;
  personalBest: number;
  weekly: Day[];
  units: 'ml' | 'oz';
  notify: Notify;
  weight: number;
  activity: string;
  climate: string;
};

export type Action =
  | { type: 'log'; ml: number }
  | { type: 'toggleCreatine' }
  | { type: 'set'; key: keyof AppState; value: any }
  | { type: 'reset' }
  | { type: 'setDrank'; ml: number };

export function makeInitialState(opts: {
  demoFill?: number; streakCount?: number; freezeUsed?: boolean;
} = {}): AppState {
  const { demoFill = 65, streakCount = 12, freezeUsed = false } = opts;
  const targetMl = 3500;
  const drank = Math.round(targetMl * (demoFill / 100));
  return {
    targetMl,
    drankMl: drank,
    creatineDose: 5,
    creatineTaken: true,
    streak: streakCount,
    freezeUsed,
    personalBest: 47,
    weekly: [
      { day: 'M', ml: 3600, target: 3500, hit: true },
      { day: 'T', ml: 3200, target: 3500, hit: true },
      { day: 'W', ml: 2200, target: 3500, hit: false },
      { day: 'T', ml: 3700, target: 3500, hit: true },
      { day: 'F', ml: 3400, target: 3500, hit: true },
      { day: 'S', ml: 3000, target: 3500, hit: true },
      { day: 'S', ml: drank, target: 3500, hit: false },
    ],
    units: 'ml',
    notify: { wake: '7:30 AM', midday: '1:00 PM', evening: '7:30 PM' },
    weight: 75,
    activity: 'Active',
    climate: 'Temperate',
  };
}

export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'log': {
      const drank = state.drankMl + action.ml;
      const week = [...state.weekly];
      week[week.length - 1] = {
        ...week[week.length - 1],
        ml: drank,
        hit: drank >= state.targetMl * 0.9,
      };
      return { ...state, drankMl: drank, weekly: week };
    }
    case 'toggleCreatine':
      return { ...state, creatineTaken: !state.creatineTaken };
    case 'set':
      return { ...state, [action.key]: action.value };
    case 'reset': {
      const week = [...state.weekly];
      week[week.length - 1] = { ...week[week.length - 1], ml: 0, hit: false };
      return { ...state, drankMl: 0, weekly: week };
    }
    case 'setDrank': {
      const week = [...state.weekly];
      week[week.length - 1] = {
        ...week[week.length - 1],
        ml: action.ml,
        hit: action.ml >= state.targetMl * 0.9,
      };
      return { ...state, drankMl: action.ml, weekly: week };
    }
    default:
      return state;
  }
}
