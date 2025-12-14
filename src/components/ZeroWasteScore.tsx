import React from 'react';
import { Leaf, Recycle, Scale } from 'lucide-react';

interface ZeroWasteScoreProps {
  ingredients: string[];
  recipe: {
    title: string;
    steps: string[];
    tips: string[];
  };
}

export const ZeroWasteScore: React.FC<ZeroWasteScoreProps> = ({ ingredients, recipe }) => {
  const calculateWasteScore = () => {
    // Calculate waste score based on ingredient usage and recipe steps
    const totalIngredients = ingredients.length;
    const usedIngredients = recipe.steps.join(' ').toLowerCase()
      .split(' ')
      .filter(word => ingredients.some(ing => word.includes(ing.toLowerCase()))).length;

    return Math.round((usedIngredients / totalIngredients) * 100);
  };

  const score = calculateWasteScore();

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <Recycle className="text-green-500" />
        Zero-Waste Score
      </h2>

      <div className="flex items-center justify-center mb-8">
        <div className="relative w-32 h-32">
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-4xl font-bold text-green-500">{score}%</span>
          </div>
          <svg className="transform -rotate-90 w-32 h-32">
            <circle
              cx="64"
              cy="64"
              r="60"
              stroke="#e2e8f0"
              strokeWidth="8"
              fill="none"
            />
            <circle
              cx="64"
              cy="64"
              r="60"
              stroke="#22c55e"
              strokeWidth="8"
              fill="none"
              strokeDasharray={`${2 * Math.PI * 60}`}
              strokeDashoffset={`${2 * Math.PI * 60 * (1 - score / 100)}`}
              className="transition-all duration-1000 ease-out"
            />
          </svg>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-start gap-2">
          <Scale className="text-green-500 mt-1" />
          <div>
            <h3 className="font-semibold">Ingredient Usage</h3>
            <p className="text-gray-600 text-sm">
              {score >= 80 ? 'Excellent' : score >= 60 ? 'Good' : 'Could be improved'} use of ingredients
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2">
          <Leaf className="text-green-500 mt-1" />
          <div>
            <h3 className="font-semibold">Waste Reduction Tips</h3>
            <ul className="text-gray-600 text-sm space-y-2 mt-2">
              {recipe.tips.map((tip, index) => (
                <li key={index} className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};