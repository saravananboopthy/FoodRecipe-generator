import React, { useState } from 'react';
import { Star, Cookie, ChefHat, Sparkles, Heart, Crown } from 'lucide-react';

interface KidsRecipe {
  title: string;
  difficulty: 'easy' | 'medium';
  time: string;
  steps: string[];
  funFacts: string[];
  mascotTips: string[];
  stars: number;
}

export const KidsCookingMode: React.FC<{
  recipe: KidsRecipe | null;
  onBack: () => void;
}> = ({ recipe, onBack }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [collectedStars, setCollectedStars] = useState(0);
  const [showCelebration, setShowCelebration] = useState(false);

  const handleStepComplete = () => {
    if (recipe && currentStep < recipe.steps.length - 1) {
      setCurrentStep(currentStep + 1);
      setCollectedStars(prev => prev + 1);
      setShowCelebration(true);
      setTimeout(() => setShowCelebration(false), 2000);
    }
  };

  if (!recipe) {
    return (
      <div className="min-h-screen bg-gradient-to-r from-pink-200 via-purple-200 to-blue-200 p-8">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={onBack}
            className="mb-8 px-6 py-3 bg-pink-500 text-white rounded-full font-bold text-lg hover:bg-pink-600 transition-all transform hover:scale-105 flex items-center gap-2"
          >
            <ChefHat className="animate-bounce" />
            Back to Kitchen
          </button>
          
          <div className="text-center">
            <h2 className="text-3xl font-bold text-purple-700 mb-4">No Recipe Selected</h2>
            <p className="text-lg text-purple-600">Let's find something yummy to cook!</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-r from-pink-200 via-purple-200 to-blue-200 p-8">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={onBack}
          className="mb-8 px-6 py-3 bg-pink-500 text-white rounded-full font-bold text-lg hover:bg-pink-600 transition-all transform hover:scale-105 flex items-center gap-2"
        >
          <ChefHat className="animate-bounce" />
          Back to Kitchen
        </button>

        <div className="bg-white rounded-3xl shadow-xl p-8 mb-8 transform hover:scale-[1.01] transition-transform">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-4xl font-bold text-purple-600 flex items-center gap-3">
              {recipe.title}
              <Cookie className="text-yellow-500 animate-spin-slow" />
            </h1>
            <div className="flex items-center gap-2">
              {[...Array(recipe.stars)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-8 h-8 ${
                    i < collectedStars ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'
                  } transform hover:scale-110 transition-transform`}
                />
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="bg-purple-100 rounded-2xl p-6">
                <h3 className="text-2xl font-bold text-purple-700 mb-4 flex items-center gap-2">
                  <Crown className="text-yellow-500" />
                  Chef's Special Tips
                </h3>
                <ul className="space-y-3">
                  {recipe.mascotTips.map((tip, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-2 text-purple-700 animate-fade-in"
                      style={{ animationDelay: `${index * 200}ms` }}
                    >
                      <Heart className="w-6 h-6 text-pink-500 mt-1" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-blue-100 rounded-2xl p-6">
                <h3 className="text-2xl font-bold text-blue-700 mb-4 flex items-center gap-2">
                  <Sparkles className="text-yellow-500" />
                  Fun Food Facts
                </h3>
                <ul className="space-y-3">
                  {recipe.funFacts.map((fact, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-2 text-blue-700 animate-fade-in"
                      style={{ animationDelay: `${index * 200}ms` }}
                    >
                      <Star className="w-6 h-6 text-yellow-500 mt-1" />
                      <span>{fact}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="bg-pink-100 rounded-2xl p-6">
              <h3 className="text-2xl font-bold text-pink-700 mb-4 flex items-center gap-2">
                <ChefHat className="text-pink-500" />
                Cooking Steps
              </h3>
              <div className="space-y-4">
                {recipe.steps.map((step, index) => (
                  <div
                    key={index}
                    className={`p-4 rounded-xl transition-all transform hover:scale-[1.02] ${
                      index === currentStep
                        ? 'bg-pink-500 text-white shadow-lg scale-105'
                        : index < currentStep
                        ? 'bg-green-100 text-green-700'
                        : 'bg-white text-pink-700'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="bg-white rounded-full w-8 h-8 flex items-center justify-center text-pink-500 font-bold">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <p className="text-lg">{step}</p>
                        {index === currentStep && (
                          <button
                            onClick={handleStepComplete}
                            className="mt-4 px-6 py-2 bg-yellow-400 text-pink-700 rounded-full font-bold hover:bg-yellow-300 transition-colors transform hover:scale-105"
                          >
                            I did it! ⭐
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {showCelebration && (
          <div className="fixed inset-0 flex items-center justify-center pointer-events-none">
            <div className="animate-bounce text-6xl">🌟</div>
          </div>
        )}
      </div>
    </div>
  );
};