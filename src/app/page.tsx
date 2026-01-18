'use client';

import { useState, useEffect } from 'react';
import GameInterface from '@/components/GameInterface';
import HomeScreen from '@/components/HomeScreen';
import ClientOnly from '@/components/ClientOnly';

export default function Home() {
  const [currentView, setCurrentView] = useState<'home' | 'game'>('home');
  const [selectedGame, setSelectedGame] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);

  const handleGameSelect = (gameType: string) => {
    setSelectedGame(gameType);
    setCurrentView('game');
  };

  const handleBackToHome = () => {
    setCurrentView('home');
    setSelectedGame('');
  };

  // Set loading to false after component mounts
  useEffect(() => {
    setIsLoading(false);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-400 via-purple-500 to-pink-400 flex items-center justify-center p-4">
      <div className="w-full max-w-sm h-[600px] bg-white rounded-3xl shadow-2xl overflow-hidden relative">
        {/* Phone frame styling */}
        <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-32 h-6 bg-black rounded-b-3xl z-10"></div>
        
        <div className="h-full flex flex-col">
          <ClientOnly fallback={
            <div className="h-full flex items-center justify-center bg-gradient-to-b from-yellow-100 via-orange-100 to-red-100">
              <div className="text-center">
                <div className="text-4xl mb-4">🎮</div>
                <div className="text-xl font-bold text-gray-700">Loading...</div>
              </div>
            </div>
          }>
            {currentView === 'home' ? (
              <HomeScreen onGameSelect={handleGameSelect} />
            ) : (
              <GameInterface 
                gameType={selectedGame} 
                onBackToHome={handleBackToHome}
              />
            )}
          </ClientOnly>
        </div>
      </div>
    </div>
  );
}
