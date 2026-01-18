'use client';

import { useEffect } from 'react';

interface HomeScreenProps {
  onGameSelect: (gameType: string) => void;
}

export default function HomeScreen({ onGameSelect }: HomeScreenProps) {
  useEffect(() => {
    // Speak welcome message when component mounts
    // Use a longer delay to ensure client-side hydration is complete
    const timer = setTimeout(() => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          const utterance = new SpeechSynthesisUtterance(
            "Welcome to your learning app! Choose a game to play with me! You can speak your answers!"
          );
          utterance.rate = 0.8;
          utterance.pitch = 1.2;
          speechSynthesis.speak(utterance);
        } catch (error) {
          console.log('Speech synthesis not available');
        }
      }
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  const handleGameSelect = (gameType: string) => {
    // Speak the selection
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        const utterance = new SpeechSynthesisUtterance(
          `Great choice! Let's play the ${gameType} game! Just speak your answers!`
        );
        utterance.rate = 0.8;
        utterance.pitch = 1.2;
        speechSynthesis.speak(utterance);
      } catch (error) {
        console.log('Speech synthesis not available');
      }
    }
    
    onGameSelect(gameType);
  };

  return (
    <div className="h-full bg-gradient-to-b from-yellow-100 via-amber-100 to-orange-100 flex flex-col">
      {/* Header */}
      <div className="bg-gradient-to-r from-sky-400 to-blue-500 text-white p-10 text-center shadow-2xl rounded-b-3xl">
        <h1 className="text-5xl font-bold mb-4">🎮 Learning Fun!</h1>
        <p className="text-2xl opacity-90">Choose a game to play!</p>
      </div>

      {/* Game Selection */}
      <div className="flex-1 p-6 space-y-6">
        <div className="grid gap-8">
          <button
            onClick={() => handleGameSelect('animal')}
            className="relative overflow-hidden bg-gradient-to-br from-yellow-300 to-yellow-400 hover:from-yellow-400 hover:to-yellow-500 text-yellow-900 p-10 rounded-3xl shadow-2xl transform hover:scale-110 hover:rotate-2 transition-all duration-500 text-3xl font-bold border-4 border-yellow-200 hover:border-yellow-300 group"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
            <div className="relative flex items-center justify-center space-x-8">
              <span className="text-8xl animate-bounce">🐷</span>
              <span className="text-4xl font-extrabold">Animal Guessing Game</span>
            </div>
            <p className="relative text-xl opacity-90 mt-6 font-semibold">Guess the animal I'm thinking of!</p>
          </button>

          <button
            onClick={() => handleGameSelect('counting')}
            className="relative overflow-hidden bg-gradient-to-br from-sky-300 to-sky-400 hover:from-sky-400 hover:to-sky-500 text-sky-900 p-10 rounded-3xl shadow-2xl transform hover:scale-110 hover:-rotate-2 transition-all duration-500 text-3xl font-bold border-4 border-sky-200 hover:border-sky-300 group"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
            <div className="relative flex items-center justify-center space-x-8">
              <span className="text-8xl animate-pulse">🧮</span>
              <span className="text-4xl font-extrabold">Counting Game</span>
            </div>
            <p className="relative text-xl opacity-90 mt-6 font-semibold">Let's count together!</p>
          </button>

          <button
            onClick={() => handleGameSelect('colors')}
            className="relative overflow-hidden bg-gradient-to-br from-orange-300 to-orange-400 hover:from-orange-400 hover:to-orange-500 text-orange-900 p-10 rounded-3xl shadow-2xl transform hover:scale-110 hover:rotate-2 transition-all duration-500 text-3xl font-bold border-4 border-orange-200 hover:border-orange-300 group"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
            <div className="relative flex items-center justify-center space-x-8">
              <span className="text-8xl animate-spin" style={{ animationDuration: '3s' }}>🌈</span>
              <span className="text-4xl font-extrabold">Color Learning</span>
            </div>
            <p className="relative text-xl opacity-90 mt-6 font-semibold">Learn about colors!</p>
          </button>
        </div>

        {/* Instructions */}
        <div className="bg-white/95 rounded-3xl p-8 mt-8 border-4 border-yellow-200 shadow-2xl">
          <h3 className="text-2xl font-bold text-yellow-800 mb-4">How to Play:</h3>
          <ul className="text-lg text-yellow-700 space-y-3 font-semibold">
            <li>• Tap a game to start playing</li>
            <li>• Listen to my voice instructions</li>
            <li>• 🎤 Speak your answers (recommended)</li>
            <li>• Or type if you prefer</li>
            <li>• Have fun learning!</li>
          </ul>
        </div>
      </div>
    </div>
  );
} 