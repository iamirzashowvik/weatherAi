import { create } from 'zustand';
import { Coordinates, Units, WeatherReport } from '../features/weather/hooks/types';

type AppStore = {
  units: Units;
  selectedLocation: Coordinates | null;
  recentLocations: Coordinates[];
  cachedReport: WeatherReport | null;
  setUnits: (units: Units) => void;
  setSelectedLocation: (location: Coordinates | null) => void;
  setRecentLocation: (location: Coordinates) => void;
  setCachedReport: (report: WeatherReport | null) => void;
};

export const useAppStore = create<AppStore>((set) => ({
  units: 'metric',
  selectedLocation: null,
  recentLocations: [],
  cachedReport: null,
  setUnits: (units) => set({ units }),
  setSelectedLocation: (selectedLocation) => set({ selectedLocation }),
  setRecentLocation: (location) =>
    set((state) => ({
      selectedLocation: location,
      recentLocations: [location, ...state.recentLocations.filter((item) => item.label !== location.label)].slice(0, 6),
    })),
  setCachedReport: (cachedReport) => set({ cachedReport }),
}));
