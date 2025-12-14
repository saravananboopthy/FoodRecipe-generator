import React, { useState, useEffect } from 'react';
import { Trophy, Clock, Star } from 'lucide-react';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI('AIzaSyAbT84OsZXcsNfc8Go3iaXHaep-jjgL3vc');

interface Challenge {
  id: string;
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  timeLimit: number;
  points: number;
}

export const CookingChallenge: React.FC = () => {
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [activeChallenge, setActiveChallenge] = useState<Challenge | null>(null);
  const [timeRemaining, setTimeRemaining] = useState<number>(0);

  useEffect(() => {
    const fetchChallenges = async () => {
      try {
        const model = genAI.getGenerativeModel({ 
          model: "gemini-2.0-flash",
          generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 4096,
          }
        });

        const prompt = `Generate 3 cooking challenges with different difficulty levels. Each challenge should include:
        {
          "id": "unique-id",
          "title": "string",
          "description": "string",
          "difficulty": "easy" | "medium" | "hard",
          "timeLimit": number (in minutes),
          "points": number
        }
        Return as a JSON array.`;

        const result = await model.generateContent(prompt);
        const response = result.response;
        const text = response.text();
        const cleaned = text.replace(/```json/g, '').replace(/```/g, '').trim();
        const parsed = JSON.parse(cleaned);
        setChallenges(parsed);
      } catch (error) {
        console.error('Error fetching challenges:', error);
      }
    };

    fetchChallenges();
  }, []);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (activeChallenge && timeRemaining > 0) {
      timer = setInterval(() => {
        setTimeRemaining(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [activeChallenge, timeRemaining]);

  const startChallenge = (challenge: Challenge) => {
    setActiveChallenge(challenge);
    setTimeRemaining(challenge.timeLimit * 60);
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Trophy className="text-yellow-500" />
          Cooking Challenges
        </h2>
      </div>

      {!activeChallenge ? (
        <div className="grid gap-4">
          {challenges.map((challenge) => (
            <div
              key={challenge.id}
              className="border rounded-lg p-4 hover:border-orange-500 transition-colors"
            >
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-lg font-semibold">{challenge.title}</h3>
                <span className="px-2 py-1 bg-orange-100 text-orange-800 rounded-full text-sm capitalize">
                  {challenge.difficulty}
                </span>
              </div>
              <p className="text-gray-600 mb-4">{challenge.description}</p>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Clock size={16} className="text-gray-500" />
                  <span>{challenge.timeLimit} min</span>
                  <Star size={16} className="text-yellow-500 ml-2" />
                  <span>{challenge.points} pts</span>
                </div>
                <button
                  onClick={() => startChallenge(challenge)}
                  className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
                >
                  Start Challenge
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="text-center">
            <h3 className="text-xl font-bold mb-2">{activeChallenge.title}</h3>
            <p className="text-gray-600">{activeChallenge.description}</p>
          </div>

          <div className="flex justify-center items-center gap-4">
            <div className="text-4xl font-bold text-orange-500">
              {Math.floor(timeRemaining / 60)}:
              {(timeRemaining % 60).toString().padStart(2, '0')}
            </div>
          </div>

          <div className="flex justify-center">
            <button
              onClick={() => setActiveChallenge(null)}
              className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
            >
              End Challenge
            </button>
          </div>
        </div>
      )}
    </div>
  );
};