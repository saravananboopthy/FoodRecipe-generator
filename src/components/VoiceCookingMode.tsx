import React, { useState, useCallback, useEffect } from 'react';
import { Mic, MicOff, Volume2, VolumeX } from 'lucide-react';

interface VoiceCookingModeProps {
  steps: string[];
  language: string;
}

export const VoiceCookingMode: React.FC<VoiceCookingModeProps> = ({
  steps,
  language,
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [recognition, setRecognition] = useState<SpeechRecognition | null>(null);

  useEffect(() => {
    if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const newRecognition = new SpeechRecognition();
      
      newRecognition.continuous = true;
      newRecognition.interimResults = false;
      newRecognition.lang = language;

      newRecognition.onresult = (event) => {
        const transcript = event.results[event.results.length - 1][0].transcript.toLowerCase();
        
        if (transcript.includes('next') || transcript.includes('next step')) {
          setCurrentStep((prev) => Math.min(prev + 1, steps.length - 1));
          speakText(steps[currentStep + 1]);
        } else if (transcript.includes('previous') || transcript.includes('back')) {
          setCurrentStep((prev) => Math.max(prev - 1, 0));
          speakText(steps[currentStep - 1]);
        } else if (transcript.includes('repeat')) {
          speakText(steps[currentStep]);
        }
      };

      newRecognition.onend = () => {
        if (isListening) {
          newRecognition.start();
        }
      };

      setRecognition(newRecognition);
    }
  }, [language, steps, currentStep, isListening]);

  const toggleListening = useCallback(() => {
    if (!recognition) return;

    if (isListening) {
      recognition.stop();
      setIsListening(false);
    } else {
      recognition.start();
      setIsListening(true);
    }
  }, [isListening, recognition]);

  const speakText = useCallback((text: string) => {
    if (isSpeaking) {
      window.speechSynthesis.cancel();
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }, [language, isSpeaking]);

  const stopSpeaking = useCallback(() => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, []);

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Voice Cooking Mode</h2>
        <div className="flex gap-4">
          <button
            onClick={toggleListening}
            className={`p-3 rounded-full ${
              isListening ? 'bg-red-500' : 'bg-orange-500'
            } text-white hover:opacity-90 transition-opacity`}
          >
            {isListening ? <MicOff size={20} /> : <Mic size={20} />}
          </button>
          <button
            onClick={isSpeaking ? stopSpeaking : () => speakText(steps[currentStep])}
            className={`p-3 rounded-full ${
              isSpeaking ? 'bg-red-500' : 'bg-orange-500'
            } text-white hover:opacity-90 transition-opacity`}
          >
            {isSpeaking ? <VolumeX size={20} /> : <Volume2 size={20} />}
          </button>
        </div>
      </div>

      <div className="space-y-6">
        {steps.map((step, index) => (
          <div
            key={index}
            className={`p-4 rounded-lg transition-all ${
              index === currentStep
                ? 'bg-orange-100 border-l-4 border-orange-500'
                : 'bg-gray-50'
            }`}
          >
            <p className={`${index === currentStep ? 'font-medium' : ''}`}>
              {step}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-6 flex justify-between">
        <button
          onClick={() => {
            setCurrentStep((prev) => Math.max(prev - 1, 0));
            speakText(steps[Math.max(currentStep - 1, 0)]);
          }}
          disabled={currentStep === 0}
          className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Previous Step
        </button>
        <button
          onClick={() => {
            setCurrentStep((prev) => Math.min(prev + 1, steps.length - 1));
            speakText(steps[Math.min(currentStep + 1, steps.length - 1)]);
          }}
          disabled={currentStep === steps.length - 1}
          className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Next Step
        </button>
      </div>
    </div>
  );
};