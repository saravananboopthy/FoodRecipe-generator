import { create } from 'zustand';

interface RecipeState {
  inventory: string[];
  leftoverIngredients: string[];
  moodBasedSuggestions: string[];
  userPreferences: {
    spicyLevel: number;
    sweetLevel: number;
    umamiLevel: number;
    sourLevel: number;
  };
  addToInventory: (item: string) => void;
  removeFromInventory: (item: string) => void;
  updateLeftovers: (leftovers: string[]) => void;
  updateMoodSuggestions: (suggestions: string[]) => void;
  updatePreferences: (preferences: Partial<RecipeState['userPreferences']>) => void;
}

export const useRecipeStore = create<RecipeState>((set) => ({
  inventory: [],
  leftoverIngredients: [],
  moodBasedSuggestions: [],
  userPreferences: {
    spicyLevel: 0,
    sweetLevel: 0,
    umamiLevel: 0,
    sourLevel: 0,
  },
  addToInventory: (item) =>
    set((state) => ({ inventory: [...state.inventory, item] })),
  removeFromInventory: (item) =>
    set((state) => ({
      inventory: state.inventory.filter((i) => i !== item),
    })),
  updateLeftovers: (leftovers) =>
    set(() => ({ leftoverIngredients: leftovers })),
  updateMoodSuggestions: (suggestions) =>
    set(() => ({ moodBasedSuggestions: suggestions })),
  updatePreferences: (preferences) =>
    set((state) => ({
      userPreferences: { ...state.userPreferences, ...preferences },
    })),
}));