import React, { useState, useCallback } from 'react';
import { Smile, Frown, Meh, Coffee, Star } from 'lucide-react';
import { useRecipeStore } from '../store/recipeStore';

const moods = [
  { id: 'happy', icon: Smile, label: 'Happy', color: 'text-yellow-500' },
  { id: 'tired', icon: Coffee, label: 'Tired', color: 'text-blue-500' },
  { id: 'stressed', icon: Frown, label: 'Stressed', color: 'text-red-500' },
  { id: 'neutral', icon: Meh, label: 'Neutral', color: 'text-gray-500' },
  { id: 'celebratory', icon: Star, label: 'Celebratory', color: 'text-purple-500' },
];

export const MoodBasedSuggestions: React.FC = () => {
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const updateMoodSuggestions = useRecipeStore((state) => state.updateMoodSuggestions);
  const moodBasedSuggestions = useRecipeStore((state) => state.moodBasedSuggestions);

  const handleMoodSelection = useCallback(async (mood: string) => {
    setSelectedMood(mood);
    
    // Here you would typically call your Gemini API to get mood-based suggestions
    const suggestions = [
      'Comforting Mac and Cheese',
      'Quick Energy-Boosting Smoothie',
      'Calming Chamomile Tea with Honey',
      'Celebratory Chocolate Cake',
      'Light and Fresh Garden Salad',
    ];
    
    updateMoodSuggestions(suggestions);
  }, [updateMoodSuggestions]);

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold mb-6">How are you feeling today?</h2>
      
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
        {moods.map(({ id, icon: Icon, label, color }) => (
          <button
            key={id}
            onClick={() => handleMoodSelection(id)}
            className={`flex flex-col items-center p-4 rounded-lg border-2 transition-all ${
              selectedMood === id
                ? 'border-orange-500 bg-orange-50'
                : 'border-gray-200 hover:border-orange-200'
            }`}
          >
            <Icon className={`w-8 h-8 ${color} mb-2`} />
            <span className="text-sm font-medium">{label}</span>
          </button>
        ))}
      </div>

      {selectedMood && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Suggested Recipes:</h3>
          <div className="grid gap-4">
            {moodBasedSuggestions.map((suggestion, index) => (
              <div
                key={index}
                className="p-4 bg-orange-50 rounded-lg hover:bg-orange-100 transition-colors"
              >
                {suggestion}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};