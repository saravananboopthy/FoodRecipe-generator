import React, { useState, useEffect, useCallback } from 'react';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { ChefHat, Clock, Utensils, Info, BookOpen, Users, Award, Flame, Sparkles, Leaf, Mic, Globe, Volume as VolumeUp, MicOff, Sun, Moon, Star, ShoppingBag, Youtube, ThumbsUp, Timer, Wand2 } from 'lucide-react';
import 'regenerator-runtime/runtime';
import { CameraScanner } from './components/CameraScanner';
import { VoiceCookingMode } from './components/VoiceCookingMode';
import { MoodBasedSuggestions } from './components/MoodBasedSuggestions';
import { LeftoverTransformation } from './components/LeftoverTransformation';
import { CookingChallenge } from './components/CookingChallenge';
import { ZeroWasteScore } from './components/ZeroWasteScore';
import { SeasonalSuggestions } from './components/SeasonalSuggestions';
import { KidsCookingMode } from './components/KidsCookingMode';

const genAI = new GoogleGenerativeAI('AIzaSyAbT84OsZXcsNfc8Go3iaXHaep-jjgL3vc');

interface Recipe {
  title: string;
  duration: string;
  steps: string[];
  imageUrl: string;
  servings: string;
  difficulty: string;
  tips: string[];
  nutritionInfo: string[];
  youtubeLink?: string;
  groceryLinks?: string[];
  rating?: string;
  reviews?: string[];
  leftoverRecipes?: string[];
  cookingProgress?: string[];
}

interface Language {
  code: string;
  name: string;
  nativeName: string;
  voiceURI?: string;
}

const languages: Language[] = [
  { code: 'en-US', name: 'English', nativeName: 'English' },
  { code: 'ta-IN', name: 'Tamil', nativeName: 'தமிழ்' },
  { code: 'es-ES', name: 'Spanish', nativeName: 'Español' },
  { code: 'zh-CN', name: 'Mandarin Chinese', nativeName: '中文' },
  { code: 'hi-IN', name: 'Hindi', nativeName: 'हिन्दी' },
  { code: 'ar-SA', name: 'Arabic', nativeName: 'العربية' },
  { code: 'bn-IN', name: 'Bengali', nativeName: 'বাংলা' },
  { code: 'pt-BR', name: 'Portuguese', nativeName: 'Português' },
  { code: 'ru-RU', name: 'Russian', nativeName: 'Русский' },
  { code: 'ja-JP', name: 'Japanese', nativeName: '日本語' },
  { code: 'pa-IN', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ' },
  { code: 'mr-IN', name: 'Marathi', nativeName: 'मराठी' },
  { code: 'te-IN', name: 'Telugu', nativeName: 'తెలుగు' },
  { code: 'tr-TR', name: 'Turkish', nativeName: 'Türkçe' },
  { code: 'ko-KR', name: 'Korean', nativeName: '한국어' },
  { code: 'fr-FR', name: 'French', nativeName: 'Français' }
];

function App() {
  const [ingredients, setIngredients] = useState('');
  const [loading, setLoading] = useState(false);
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [showRecipe, setShowRecipe] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastRequestTime, setLastRequestTime] = useState(0);
  const [selectedLanguage, setSelectedLanguage] = useState<Language>(languages[0]);
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState<SpeechRecognition | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [progress, setProgress] = useState(0);
  const [debouncedTranscript, setDebouncedTranscript] = useState('');
  const [isKidsMode, setIsKidsMode] = useState(false);
  const [kidsRecipe, setKidsRecipe] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (debouncedTranscript) {
        setIngredients(prev => {
          const newText = prev.trim() + ' ' + debouncedTranscript.trim();
          return newText.trim();
        });
        setDebouncedTranscript('');
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [debouncedTranscript]);

  useEffect(() => {
    if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const newRecognition = new SpeechRecognition();
      
      newRecognition.continuous = false;
      newRecognition.interimResults = false;
      newRecognition.maxAlternatives = 10;
      newRecognition.lang = selectedLanguage.code;
      
      newRecognition.onstart = () => {
        setIsListening(true);
        setError(null);
      };

      newRecognition.onresult = (event) => {
        const transcript = Array.from(event.results)
          .map(result => {
            const alternatives = Array.from(result);
            return alternatives.reduce((best, current) => 
              current.confidence > best.confidence ? current : best
            ).transcript;
          })
          .join(' ');
        
        setDebouncedTranscript(transcript);
      };

      newRecognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        if (event.error === 'no-speech') {
          setError('No speech detected. Please try speaking again.');
        } else if (event.error === 'audio-capture') {
          setError('Please check your microphone and allow access.');
        } else if (event.error === 'not-allowed') {
          setError('Please enable microphone access to use voice input.');
        } else {
          setError('Voice recognition error. Please try again.');
        }
      };

      newRecognition.onend = () => {
        setIsListening(false);
      };

      setRecognition(newRecognition);
    }
  }, [selectedLanguage]);

  const toggleListening = useCallback(() => {
    if (!recognition) return;

    try {
      if (isListening) {
        recognition.stop();
      } else {
        setError(null);
        recognition.start();
      }
    } catch (err) {
      console.error('Speech recognition error:', err);
      setIsListening(false);
      setError('Voice recognition error. Please try again.');
    }
  }, [isListening, recognition]);

  const speakText = useCallback((text: string) => {
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = selectedLanguage.code;
    utterance.rate = 0.9;
    utterance.pitch = 1;
    
    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find(v => v.lang === selectedLanguage.code) || voices[0];
    if (voice) utterance.voice = voice;

    window.speechSynthesis.speak(utterance);
  }, [selectedLanguage]);

  const validateRecipe = (recipe: any): recipe is Recipe => {
    return (
      typeof recipe === 'object' &&
      typeof recipe.title === 'string' &&
      typeof recipe.duration === 'string' &&
      Array.isArray(recipe.steps) &&
      typeof recipe.imageUrl === 'string' &&
      typeof recipe.servings === 'string' &&
      typeof recipe.difficulty === 'string' &&
      Array.isArray(recipe.tips) &&
      Array.isArray(recipe.nutritionInfo)
    );
  };

  const generateRecipe = async () => {
    const now = Date.now();
    const timeSinceLastRequest = now - lastRequestTime;
    const minRequestInterval = 2000;

    if (timeSinceLastRequest < minRequestInterval) {
      setError('Please wait a moment before generating another recipe.');
      return;
    }

    if (!ingredients.trim()) {
      setError('Please enter some ingredients first.');
      return;
    }

    setLoading(true);
    setShowRecipe(false);
    setError(null);
    setRecipe(null);
    setLastRequestTime(now);
    setProgress(0);

    try {
      const model = genAI.getGenerativeModel({ 
        model: "gemini-2.0-flash",
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 4096,
        },
        safetySettings: [
          {
            category: "HARM_CATEGORY_HARASSMENT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE",
          },
          {
            category: "HARM_CATEGORY_HATE_SPEECH",
            threshold: "BLOCK_MEDIUM_AND_ABOVE",
          },
          {
            category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE",
          },
          {
            category: "HARM_CATEGORY_DANGEROUS_CONTENT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE",
          },
        ],
      });
      
      const prompt = `Create a detailed recipe using ONLY these exact ingredients (no additional ingredients allowed): ${ingredients}. 
        Return the response in this exact JSON format and in ${selectedLanguage.name} language:
        {
          "title": "Recipe Name",
          "duration": "Total cooking time",
          "servings": "Number of servings",
          "difficulty": "Easy/Medium/Hard",
          "steps": ["Step 1 with detailed instructions", "Step 2...", "..."],
          "tips": ["Cooking tip 1", "Cooking tip 2"],
          "nutritionInfo": ["Nutrition fact 1", "Nutrition fact 2", "Nutrition fact 3"],
          "imageUrl": "https://images.unsplash.com/photo-[specific-food-image]",
          "youtubeLink": "URL to a relevant cooking video",
          "groceryLinks": ["BigBasket or Amazon Fresh links for ingredients"],
          "rating": "Average rating out of 5 with detailed explanation",
          "reviews": ["Detailed user review 1", "Detailed user review 2"],
          "leftoverRecipes": ["Detailed recipe suggestion 1 for leftover ingredients", "Detailed recipe suggestion 2"],
          "cookingProgress": ["Prep stage", "Cooking stage", "Final stage"]
        }`;

      const result = await model.generateContent({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
      });
      
      if (!result || !result.response) {
        throw new Error('Failed to generate recipe content');
      }

      const text = result.response.text();
      
      try {
        const cleanedText = text.replace(/```json|```/g, '').trim();
      
        const parsedRecipe = JSON.parse(cleanedText);
      
        if (!validateRecipe(parsedRecipe)) {
          throw new Error('The generated recipe format was invalid');
        }
      
        if (!parsedRecipe.steps.length) {
          throw new Error('No recipe steps were generated');
        }
        setRecipe(parsedRecipe);
        setShowRecipe(true);
        setProgress(100);
      } catch (parseError) {
        if (parseError instanceof Error) {
          throw new Error(`Failed to process recipe: ${parseError.message}`);
        } else {
          throw new Error('Failed to process recipe data');
        }
      }
    } catch (error) {
      let errorMessage = 'Failed to generate recipe';
      
      if (error instanceof Error) {
        if (error.message.includes('API key')) {
          errorMessage = 'API connection error. Please try again in a moment.';
        } else if (error.message.includes('model is not found') || error.message.includes('not supported')) {
          errorMessage = 'AI service temporarily unavailable. Please try again in a moment.';
        } else if (error.message.includes('429')) {
          errorMessage = 'Too many requests. Please wait a moment before trying again.';
        } else if (error.message.includes('Failed to process recipe')) {
          errorMessage = error.message;
        } else if (error.message.includes('network')) {
          errorMessage = 'Network connection issue. Please check your internet connection.';
        } else {
          console.error('Recipe generation error:', error);
          errorMessage = 'Unable to generate recipe. Please try again.';
        }
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const generateKidsRecipe = async () => {
    if (!ingredients.trim()) {
      setError('Please enter some ingredients first.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const model = genAI.getGenerativeModel({
        model: "gemini-2.0-flash",
        generationConfig: {
          temperature: 0.8,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 4096,
        },
      });

      const prompt = `Create a fun, kid-friendly recipe using these ingredients: ${ingredients}. 
        Make it simple, safe, and entertaining. Return as JSON with this format:
        {
          "title": "Fun recipe name",
          "difficulty": "easy",
          "time": "cooking time",
          "steps": ["Simple step 1", "Simple step 2"],
          "funFacts": ["Fun fact 1", "Fun fact 2"],
          "mascotTips": ["Friendly tip 1", "Friendly tip 2"],
          "stars": 5
        }`;

      const result = await model.generateContent(prompt);
      const response = result.response;
      const text = response.text();
      const recipe = JSON.parse(text);
      setKidsRecipe(recipe);
    } catch (error) {
      console.error('Error generating kids recipe:', error);
      setError('Oops! Could not create a recipe right now. Let\'s try again!');
    } finally {
      setLoading(false);
    }
  };

  if (isKidsMode) {
    return (
      <KidsCookingMode
        recipe={kidsRecipe}
        onBack={() => setIsKidsMode(false)}
      />
    );
  }

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-gray-900' : 'bg-[url(\'https://images.unsplash.com/photo-1495195134817-aeb325a55b65?auto=format&fit=crop&q=80\')] bg-cover bg-fixed'}`}>
      <div className={`min-h-screen ${isDarkMode ? 'bg-gray-900/95' : 'bg-gradient-to-br from-orange-100/95 via-rose-100/95 to-purple-100/95'} backdrop-blur-sm`}>
        <div className="container mx-auto px-4 py-8 relative">
          <div className="absolute top-4 right-4 flex items-center gap-4 z-10">
            <button
              onClick={() => setIsKidsMode(true)}
              className={`p-2 rounded-full ${
                isDarkMode ? 'bg-purple-600 text-white' : 'bg-purple-500 text-white'
              } transition-colors transform hover:scale-110`}
              title="Switch to Kids Mode"
            >
              <Wand2 size={20} />
            </button>
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className={`p-2 rounded-full ${isDarkMode ? 'bg-gray-700 text-yellow-400' : 'bg-white/90 text-gray-800'} transition-colors`}
            >
              {isDarkMode ? <Moon size={20} /> : <Sun size={20} />}
            </button>
            <select
              value={selectedLanguage.code}
              onChange={(e) => {
                const lang = languages.find(l => l.code === e.target.value);
                if (lang) setSelectedLanguage(lang);
              }}
              className={`px-4 py-2 rounded-lg ${
                isDarkMode ? 'bg-gray-700 text-white border-gray-600' : 'bg-white/90 border-orange-200'
              } border focus:ring-2 focus:ring-orange-500`}
            >
              {languages.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.nativeName} ({lang.name})
                </option>
              ))}
            </select>
            <Globe className={isDarkMode ? 'text-orange-400' : 'text-orange-500'} size={24} />
          </div>

          <div className={`fixed bottom-4 right-4 ${isDarkMode ? 'text-gray-600' : 'text-gray-400'} opacity-30 pointer-events-none select-none text-2xl font-light tracking-wider`}>
            kv payaluga
          </div>

          <header className="text-center mb-12 animate-fade-in">
            <div className="flex justify-center mb-4 hover:scale-110 transition-transform duration-300">
              <ChefHat size={48} className={isDarkMode ? 'text-orange-400' : 'text-orange-500'} />
            </div>
            <h1 className={`text-4xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'} mb-2 hover:text-orange-500 transition-colors duration-300`}>
              Smart Recipe Generator
            </h1>
            <p className={isDarkMode ? 'text-gray-300' : 'text-gray-600'}>Create delicious dishes with exactly what you have!</p>
          </header>

          <div className="max-w-4xl mx-auto">
            <div className={`${isDarkMode ? 'bg-gray-800/90' : 'bg-white/90'} backdrop-blur-md rounded-lg shadow-xl p-6 mb-8`}>
              <div className="flex items-center gap-4 mb-4">
                <CameraScanner />
                <MoodBasedSuggestions />
              </div>
              
              <div className="relative">
                <textarea
                  value={ingredients}
                  onChange={(e) => setIngredients(e.target.value)}
                  placeholder={`List your ingredients in ${selectedLanguage.nativeName}`}
                  className={`w-full p-4 border ${
                    isDarkMode ? 'bg-gray-700 text-white border-gray-600' : 'bg-white border-gray-300'
                  } rounded-lg mb-4 h-32 focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-300`}
                />
                <button
                  onClick={toggleListening}
                  className={`absolute bottom-8 right-4 p-3 rounded-full ${
                    isListening ? 'bg-red-500 animate-pulse' : 'bg-orange-500'
                  } text-white hover:scale-110 transition-transform duration-300 shadow-lg`}
                  title={isListening ? 'Stop recording' : 'Start recording'}
                >
                  {isListening ? <MicOff size={20} /> : <Mic size={20} />}
                </button>
              </div>

              {error && (
                <div className={`mb-4 p-4 ${isDarkMode ? 'bg-red-900/50 text-red-300' : 'bg-red-50 text-red-600'} rounded-lg animate-fade-in`}>
                  {error}
                </div>
              )}

              <button
                onClick={isKidsMode ? generateKidsRecipe : generateRecipe}
                disabled={loading || !ingredients.trim()}
                className={`w-full ${
                  isDarkMode ? 'bg-orange-600 hover:bg-orange-700' : 'bg-orange-500 hover:bg-orange-600'
                } text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300 disabled:opacity-50 flex items-center justify-center gap-2 group`}
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    Creating Your Perfect Recipe...
                  </>
                ) : (
                  <>
                    <BookOpen size={20} className="group-hover:rotate-12 transition-transform duration-300" />
                    Create Recipe
                  </>
                )}
              </button>

              {loading && (
                <div className="mt-4">
                  <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
                    <div
                      className="bg-orange-500 h-2.5 rounded-full transition-all duration-500"
                      style={{ width: `${progress}%` }}
                    ></div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
                <LeftoverTransformation />
                <CookingChallenge />
              </div>
            </div>

            {recipe && (
              <div className={`transform transition-all duration-500 ${showRecipe ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}>
                <div className={`${isDarkMode ? 'bg-gray-800/90' : 'bg-white/90'} backdrop-blur-md rounded-lg shadow-xl p-6 mb-8`}>
                  <div className={`border-b ${isDarkMode ? 'border-gray-700' : 'border-orange-200'} pb-6 mb-6`}>
                    <div className="flex items-center justify-between mb-4">
                      <h2 className={`text-3xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'} flex items-center gap-2 animate-slide-up`}>
                        {recipe.title}
                        <Sparkles className="text-orange-500 animate-pulse" size={24} />
                      </h2>
                      <button
                        onClick={() => speakText(recipe.title)}
                        className={`p-2 rounded-full ${
                          isDarkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-orange-100 hover:bg-orange-200'
                        } transition-colors`}
                      >
                        <VolumeUp className="w-5 h-5 text-orange-500" />
                      </button>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                      <div className={`flex items-center ${
                        isDarkMode ? 'bg-gray-700' : 'bg-orange-50'
                      } p-3 rounded-lg transform hover:scale-105 transition-transform duration-300 animate-fade-in`}>
                        <Clock className="text-orange-500 mr-2 animate-pulse" size={20} />
                        <div>
                          <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Duration</p>
                          <p className={isDarkMode ? 'text-white' : 'text-gray-700'}>{recipe.duration}</p>
                        </div>
                      </div>
                      <div className={`flex items-center ${
                        isDarkMode ? 'bg-gray-700' : 'bg-orange-50'
                      } p-3 rounded-lg transform hover:scale-105 transition-transform duration-300 animate-fade-in delay-100`}>
                        <Users className="text-orange-500 mr-2" size={20} />
                        <div>
                          <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Servings</p>
                          <p className={isDarkMode ? 'text-white' : 'text-gray-700'}>{recipe.servings}</p>
                        </div>
                      </div>
                      <div className={`flex items-center ${
                        isDarkMode ? 'bg-gray-700' : 'bg-orange-50'
                      } p-3 rounded-lg transform hover:scale-105 transition-transform duration-300 animate-fade-in delay-200`}>
                        <Award className="text-orange-500 mr-2" size={20} />
                        <div>
                          <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Difficulty</p>
                          <p className={isDarkMode ? 'text-white' : 'text-gray-700'}>{recipe.difficulty}</p>
                        </div>
                      </div>
                      <div className={`flex items-center ${
                        isDarkMode ? 'bg-gray-700' : 'bg-orange-50'
                      } p-3 rounded-lg transform hover:scale-105 transition-transform duration-300 animate-fade-in delay-300`}>
                        <Star className="text-orange-500 mr-2" size={20} />
                        <div>
                          <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Rating</p>
                          <p className={isDarkMode ? 'text-white' : 'text-gray-700'}>{recipe.rating || '4.5/5'}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <VoiceCookingMode steps={recipe.steps} language={selectedLanguage.code} />
                  
                  <ZeroWasteScore ingredients={ingredients.split(',')} recipe={recipe} />
                  
                  <SeasonalSuggestions />

                  <div className="mb-8 animate-slide-up">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className={`text-xl font-semibold ${isDarkMode ? 'text-white' : 'text-gray-800'} flex items-center`}>
                        <Utensils className="text-orange-500 mr-2 animate-spin-slow" />
                        Step-by-Step Instructions
                      </h3>
                      <button
                        onClick={() => speakText(recipe.steps.join('. '))}
                        className={`p-2 rounded-full ${
                          isDarkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-orange-100 hover:bg-orange-200'
                        } transition-colors`}
                      >
                        <VolumeUp className="w-5 h-5 text-orange-500" />
                      </button>
                    </div>
                    <ol className="list-decimal list-inside space-y-4">
                      {recipe.steps.map((step, index) => (
                        <li 
                          key={index} 
                          className={`${isDarkMode ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-700 hover:bg-orange-50'} pl-4 pb-4 border-b ${
                            isDarkMode ? 'border-gray-700' : 'border-gray-100'
                          } last:border-0 transition-colors duration-300 rounded-lg p-2 animate-fade-in`}
                          style={{ animationDelay: `${index * 100}ms` }}
                        >
                          <div className="inline-block">
                            <span className="font-medium text-orange-500">Step {index + 1}:</span>{' '}
                            {step}
                          </div>
                        </li>
                      ))}
                    </ol>
                  </div>

                  {recipe.youtubeLink && (
                    <div className={`${
                      isDarkMode ? 'bg-gray-700' : 'bg-orange-50'
                    } rounded-lg p-6 mb-6 transform hover:scale-[1.01] transition-transform duration-300 animate-slide-up`}>
                      <h4 className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-800'} flex items-center mb-4`}>
                        <Youtube className="text-red-500 mr-2" />
                        Video Tutorial
                      </h4>
                      <a
                        href={recipe.youtubeLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-500 hover:text-blue-600 transition-colors"
                      >
                        Watch Recipe Video
                      </a>
                    </div>
                  )}

                  {recipe.groceryLinks && recipe.groceryLinks.length > 0 && (
                    <div className={`${
                      isDarkMode ? 'bg-gray-700' : 'bg-orange-50'
                    } rounded-lg p-6 mb-6 transform hover:scale-[1.01] transition-transform duration-300 animate-slide-up`}>
                      <h4 className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-800'} flex items-center mb-4`}>
                        <ShoppingBag className="text-green-500 mr-2" />
                        Buy Ingredients
                      </h4>
                      <div className="space-y-2">
                        {recipe.groceryLinks.map((link, index) => (
                          <a
                            key={index}
                            href={link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block text-blue-500 hover:text-blue-600 transition-colors"
                          >
                            Shop on {link.includes('bigbasket') ? 'BigBasket' : 'Amazon Fresh'}
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {recipe.reviews && recipe.reviews.length > 0 && (
                    <div className={`${
                      isDarkMode ? 'bg-gray-700' : 'bg-orange-50'
                    } rounded-lg p-6 mb-6 transform hover:scale-[1.01] transition-transform duration-300 animate-slide-up`}>
                      <h4 className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-800'} flex items-center mb-4`}>
                        <ThumbsUp className="text-orange-500 mr-2" />
                        Reviews
                      </h4>
                      <div className="space-y-3">
                        {recipe.reviews.map((review, index) => (
                          <div
                            key={index}
                            className={`p-3 rounded-lg ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}
                          >
                            <p className={isDarkMode ? 'text-gray-300' : 'text-gray-700'}>{review}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {recipe.leftoverRecipes && recipe.leftoverRecipes.length > 0 && (
                    <div className={`${
                      isDarkMode ? 'bg-gray-700' : 'bg-orange-50'
                    } rounded-lg p-6 mb-6 transform hover:scale-[1.01] transition-transform duration-300 animate-slide-up`}>
                      <h4 className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-800'} flex items-center mb-4`}>
                        <Leaf className="text-green-500 mr-2" />
                        Leftover Recipe Ideas
                      </h4>
                      <ul className="space-y-2">
                        {recipe.leftoverRecipes.map((leftoverRecipe, index) => (
                          <li
                            key={index}
                            className={`flex items-start ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}
                          >
                            <span className="text-green-500 mr-2">•</span>
                            {leftoverRecipe}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {recipe.nutritionInfo && recipe.nutritionInfo.length > 0 && (
                    <div className={`${
                      isDarkMode ? 'bg-gray-700 to-gray-600' : 'bg-gradient-to-r from-green-50 to-emerald-50'
                    } rounded-lg p-6 mb-6 transform hover:scale-[1.01] transition-transform duration-300 animate-slide-up`}>
                      <div className="flex items-center justify-between mb-4">
                        <h4 className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-800'} flex items-center`}>
                          <Leaf className="text-green-500 mr-2 animate-sway" />
                          Nutrition Information
                        </h4>
                        <button
                          onClick={() => speakText(recipe.nutritionInfo.join('. '))}
                          className={`p-2 rounded-full ${
                            isDarkMode ? 'bg-gray-600 hover:bg-gray-500' : 'bg-green-100 hover:bg-green-200'
                          } transition-colors`}
                        >
                          <VolumeUp className="w-5 h-5 text-green-500" />
                        </button>
                      </div>
                      <ul className="space-y-3">
                        {recipe.nutritionInfo.map((info, index) => (
                          <li key={index} className="flex items-start hover:translate-x-2 transition-transform duration-300">
                            <span className="text-green-500 mr-2">•</span>
                            <span className={isDarkMode ? 'text-gray-300' : 'text-gray-700'}>{info}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {recipe.tips && recipe.tips.length > 0 && (
                    <div className={`${
                      isDarkMode ? 'bg-gray-700 to-gray-600' : 'bg-gradient-to-r from-orange-50 to-rose-50'
                    } rounded-lg p-6 mb-6 transform hover:scale-[1.01] transition-transform duration-300 animate-slide-up`}>
                      <div className="flex items-center justify-between mb-4">
                        <h4 className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-800'} flex items-center`}>
                          <Info className="text-orange-500 mr-2" />
                          Chef's Pro Tips
                        </h4>
                        <button
                          onClick={() => speakText(recipe.tips.join('. '))}
                          className={`p-2 rounded-full ${
                            isDarkMode ? 'bg-gray-600 hover:bg-gray-500' : 'bg-orange-100 hover:bg-orange-200'
                          } transition-colors`}
                        >
                          <VolumeUp className="w-5 h-5 text-orange-500" />
                        </button>
                      </div>
                      <ul className="space-y-3">
                        {recipe.tips.map((tip, index) => (
                          <li key={index} className="flex items-start hover:translate-x-2 transition-transform duration-300">
                            <ChefHat className="text-orange-500 mr-2 mt-1" size={16} />
                            <span className={isDarkMode ? 'text-gray-300' : 'text-gray-700'}>{tip}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {recipe.imageUrl && (
                    <div className="mt-8 rounded-lg overflow-hidden transform hover:scale-[1.02] transition-all duration-500 animate-fade-in">
                      <h4 className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-800'} mb-4 flex items-center`}>
                        <Sparkles className="text-orange-500 mr-2" />
                        Final Presentation
                      </h4>
                      <div className="relative group">
                        <img
                          src={recipe.imageUrl}
                          alt={recipe.title}
                          className="w-full h-96 object-cover rounded-lg shadow-lg transition-all duration-500 group-hover:brightness-110"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-lg flex items-end justify-center pb-4">
                          <p className="text-white text-lg font-semibold">{recipe.title}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {recipe && recipe.cookingProgress && (
              <div className="fixed right-4 top-1/2 transform -translate-y-1/2 z-50">
                <div className={`${
                  isDarkMode ? 'bg-gray-800' : 'bg-white'
                } rounded-lg shadow-xl p-4 w-64`}>
                  <h4 className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-800'} flex items-center mb-4`}>
                    <Timer className="text-orange-500 mr-2" />
                    Cooking Progress
                  </h4>
                  <div className="space-y-4">
                    {recipe.cookingProgress.map((stage, index) => (
                      <div
                        key={index}
                        className={`flex items-center ${
                          index <= progress / (100 / recipe.cookingProgress.length)
                            ? 'text-orange-500'
                            : isDarkMode ? 'text-gray-600' : 'text-gray-400'
                        }`}
                      >
                        <div className={`w-4 h-4 rounded-full ${
                          index <= progress / (100 / recipe.cookingProgress.length)
                            ? 'bg-orange-500'
                            : isDarkMode ? 'bg-gray-700' : 'bg-gray-200'
                        } mr-3`} />
                        <span className={index <= progress / (100 / recipe.cookingProgress.length)
                          ? 'font-medium'
                          : 'opacity-50'
                        }>{stage}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <footer className={`text-center ${isDarkMode ? 'text-gray-400' : 'text-gray-600'} mt-8 ${
              isDarkMode ? 'bg-gray-800/80' : 'bg-white/80'
            } rounded-lg p-6 transform hover:scale-[1.01] transition-transform duration-300 animate-fade-in`}>
              <div className={`border-t ${isDarkMode ? 'border-gray-700' : 'border-gray-200'} pt-4`}>
                <p className={`font-semibold ${isDarkMode ? 'text-orange-400' : 'text-orange-500'} hover:scale-110 transition-transform duration-300 inline-block`}>
                  Created by Sathana Sri
                </p>
              </div>
            </footer>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;