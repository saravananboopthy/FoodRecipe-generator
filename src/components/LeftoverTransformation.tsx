import React, { useState, useCallback } from 'react';
import { Camera, Leaf, RefreshCw } from 'lucide-react';
import { useRecipeStore } from '../store/recipeStore';

export const LeftoverTransformation: React.FC = () => {
  const [isCapturing, setIsCapturing] = useState(false);
  const { leftoverIngredients, updateLeftovers } = useRecipeStore();
  const [newIngredient, setNewIngredient] = useState('');

  const handleAddIngredient = useCallback(() => {
    if (newIngredient.trim()) {
      updateLeftovers([...leftoverIngredients, newIngredient.trim()]);
      setNewIngredient('');
    }
  }, [newIngredient, leftoverIngredients, updateLeftovers]);

  const handleRemoveIngredient = useCallback((index: number) => {
    const newLeftovers = leftoverIngredients.filter((_, i) => i !== index);
    updateLeftovers(newLeftovers);
  }, [leftoverIngredients, updateLeftovers]);

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Transform Your Leftovers</h2>
        <button
          onClick={() => setIsCapturing(!isCapturing)}
          className="p-3 rounded-full bg-orange-500 text-white hover:bg-orange-600 transition-colors"
        >
          <Camera size={20} />
        </button>
      </div>

      <div className="mb-6">
        <div className="flex gap-2">
          <input
            type="text"
            value={newIngredient}
            onChange={(e) => setNewIngredient(e.target.value)}
            placeholder="Add leftover ingredient..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            onKeyPress={(e) => e.key === 'Enter' && handleAddIngredient()}
          />
          <button
            onClick={handleAddIngredient}
            className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
          >
            Add
          </button>
        </div>
      </div>

      {leftoverIngredients.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {leftoverIngredients.map((ingredient, index) => (
              <div
                key={index}
                className="flex items-center gap-2 px-3 py-1 bg-orange-100 text-orange-800 rounded-full"
              >
                <span>{ingredient}</span>
                <button
                  onClick={() => handleRemoveIngredient(index)}
                  className="text-orange-600 hover:text-orange-800"
                >
                  ×
                </button>
              </div>
            ))}
          </div>

          <button
            className="w-full mt-4 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors flex items-center justify-center gap-2"
            onClick={() => {
              // Here you would typically call your Gemini API to get leftover recipes
              console.log('Generating recipes for leftovers:', leftoverIngredients);
            }}
          >
            <RefreshCw size={20} />
            Transform Leftovers
          </button>

          <div className="mt-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Leaf className="text-green-500" />
              Suggested Transformations
            </h3>
            <div className="space-y-3">
              {/* Example suggestions - replace with actual API results */}
              <div className="p-4 bg-green-50 rounded-lg">
                <h4 className="font-medium text-green-800">Quick Stir-Fry</h4>
                <p className="text-sm text-green-600 mt-1">
                  Transform your vegetables into a healthy stir-fry
                </p>
              </div>
              <div className="p-4 bg-green-50 rounded-lg">
                <h4 className="font-medium text-green-800">Leftover Bowl</h4>
                <p className="text-sm text-green-600 mt-1">
                  Create a nutritious bowl with your ingredients
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};