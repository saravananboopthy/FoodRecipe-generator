import React, { useState, useEffect } from 'react';
import { Sun, MapPin, Sprout } from 'lucide-react';
import { format } from 'date-fns';
import { GoogleGenerativeAI } from '@google/generative-ai';

interface SeasonalIngredient {
  name: string;
  season: string[];
  price: string;
  recipes: string[];
}

export const SeasonalSuggestions: React.FC = () => {
  const [location, setLocation] = useState<{ lat: number; lon: number } | null>(null);
  const [seasonalIngredients, setSeasonalIngredients] = useState<SeasonalIngredient[]>([]);
  const currentSeason = ['Winter', 'Spring', 'Summer', 'Fall'][Math.floor(new Date().getMonth() / 3)];

  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lon: position.coords.longitude,
          });
        },
        (error) => {
          console.error('Error getting location:', error);
        }
      );
    }
  }, []);

  useEffect(() => {
    const fetchSeasonalIngredients = async () => {
      if (!location) return;

      try {
        const genAI = new GoogleGenerativeAI('AIzaSyAbT84OsZXcsNfc8Go3iaXHaep-jjgL3vc');
        const model = genAI.getGenerativeModel({ 
          model: "gemini-2.0-flash",
          generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 4096,
          }
        });
        
        const prompt = `Return ONLY a JSON array of seasonal ingredients for ${currentSeason} at latitude ${location.lat}, longitude ${location.lon}. Each ingredient should be an object with the following properties: "name" (string), "season" (array of strings), "price" (string), and "recipes" (array of strings). Do not include any other text in your response. Example format: [{"name": "Tomatoes", "season": ["Summer"], "price": "$2.99/lb", "recipes": ["Tomato Salad", "Pasta Sauce"]}]`;

        const result = await model.generateContent({
          contents: [{ role: 'user', parts: [{ text: prompt }] }]
        });
        const text = result.response.text().replace(/```json|```/g, '').trim(); // Clean the response

        try {
          const parsedIngredients = JSON.parse(text);
          if (Array.isArray(parsedIngredients) && parsedIngredients.length > 0) {
            setSeasonalIngredients(parsedIngredients);
          } else {
            console.error('Invalid response format: Expected non-empty array');
          }
        } catch (parseError) {
          console.error('Error parsing JSON response:', parseError);
          console.log('Raw response:', text);
        }
      } catch (error) {
        console.error('Error fetching seasonal ingredients:', error);
      }
    };

    fetchSeasonalIngredients();
  }, [location, currentSeason]);

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Sprout className="text-green-500" />
          Seasonal & Local Ingredients
        </h2>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Sun className="text-orange-500" />
          {format(new Date(), 'MMMM yyyy')}
        </div>
      </div>

      {location && (
        <div className="flex items-center gap-2 mb-4 text-sm text-gray-600">
          <MapPin size={16} className="text-gray-400" />
          <span>Local recommendations for your area</span>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {seasonalIngredients.map((ingredient, index) => (
          <div
            key={index}
            className="border rounded-lg p-4 hover:border-green-500 transition-colors"
          >
            <h3 className="font-semibold mb-2">{ingredient.name}</h3>
            <div className="text-sm text-gray-600 space-y-2">
              <p>Best during: {ingredient.season.join(', ')}</p>
              <p>Current price: {ingredient.price}</p>
              <div className="mt-4">
                <h4 className="font-medium mb-2">Suggested Recipes:</h4>
                <ul className="list-disc list-inside space-y-1">
                  {ingredient.recipes.map((recipe, idx) => (
                    <li key={idx}>{recipe}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
