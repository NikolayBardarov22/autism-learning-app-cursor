'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

interface GameInterfaceProps {
  gameType: string;
  onBackToHome: () => void;
}

export default function GameInterface({ gameType, onBackToHome }: GameInterfaceProps) {
  const [messages, setMessages] = useState<Array<{ text: string; isUser: boolean }>>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState<SpeechRecognition | null>(null);
  const [speechAvailable, setSpeechAvailable] = useState(false);
  const [inputMode, setInputMode] = useState<'keyboard' | 'voice'>('voice'); // Default to voice
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const speak = useCallback((text: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.8;
        utterance.pitch = 1.2;
        speechSynthesis.speak(utterance);
      } catch (error) {
        console.log('Speech synthesis not available');
      }
    }
  }, []);

  const startGame = useCallback(async () => {
    let initialMessage = '';
    
    switch (gameType) {
      case 'animal':
        initialMessage = "🐷 Welcome to the Animal Game! I have a special animal in mind. It lives on a farm and says 'oink'. Can you guess what it is? Just speak your answer!";
        break;
      case 'counting':
        initialMessage = "🧮 Welcome to the Counting Game! Let's count together! I'll show you some things to count. Ready to start? Just speak your answers!";
        break;
      case 'colors':
        initialMessage = "🌈 Welcome to the Color Game! Let's learn about colors! I'll ask you about different colors. Are you ready? Just speak your answers!";
        break;
      default:
        initialMessage = "🎮 Welcome to the Learning Game! I'm here to help you learn and have fun! Just speak your answers!";
    }

    const assistantMessage = { text: initialMessage, isUser: false };
    setMessages([assistantMessage]);
    speak(initialMessage);
  }, [gameType, speak]);

  const handleSendMessage = useCallback(async (message: string) => {
    if (!message.trim()) return;

    const userMessage = { text: message, isUser: true };
    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message,
          gameType,
          context: messages
        }),
      });

      const data = await response.json();
      
      if (data.response) {
        const assistantMessage = { text: data.response, isUser: false };
        setMessages(prev => [...prev, assistantMessage]);
        speak(data.response);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage = { text: "I'm having trouble right now. Let's try again!", isUser: false };
      setMessages(prev => [...prev, errorMessage]);
      speak("I'm having trouble right now. Let's try again!");
    } finally {
      setIsLoading(false);
    }
  }, [gameType, messages, speak]);

  // Initialize speech recognition
  useEffect(() => {
    if (typeof window !== 'undefined' && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';
      recognition.maxAlternatives = 1;

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInputText(transcript);
        handleSendMessage(transcript);
        setIsListening(false);
      };

      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        
        // Only show error messages for non-user-initiated errors
        if (event.error === 'not-allowed') {
          const errorMessage = { text: "Please allow microphone access to use voice input!", isUser: false };
          setMessages(prev => [...prev, errorMessage]);
          speak("Please allow microphone access to use voice input!");
        } else if (event.error === 'network') {
          const errorMessage = { text: "Network error. Please check your connection!", isUser: false };
          setMessages(prev => [...prev, errorMessage]);
          speak("Network error. Please check your connection!");
        }
        // Don't show "no-speech" errors as they're common and not user-friendly
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.onstart = () => {
        setIsListening(true);
      };

      setRecognition(recognition);
      setSpeechAvailable(true);
    }
  }, []); // Remove handleSendMessage and speak from dependencies to avoid infinite loops

  useEffect(() => {
    // Start the game with an initial message
    startGame();
  }, [startGame]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleVoiceInput = () => {
    if (recognition && !isListening && speechAvailable) {
      setInputMode('voice');
      setIsListening(true);
      try {
        recognition.start();
      } catch (error) {
        console.error('Error starting speech recognition:', error);
        setIsListening(false);
      }
    }
  };

  const handleKeyboardInput = () => {
    setInputMode('keyboard');
    setIsListening(false);
    if (recognition) {
      try {
        recognition.stop();
      } catch (error) {
        console.error('Error stopping speech recognition:', error);
      }
    }
    // Focus on input field
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendMessage(inputText);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(inputText);
    }
  };

  const getGameTitle = () => {
    switch (gameType) {
      case 'animal': return '🐷 Animal Game';
      case 'counting': return '🧮 Counting Game';
      case 'colors': return '🌈 Color Game';
      default: return '🎮 Learning Game';
    }
  };

  return (
    <div className="h-full bg-gradient-to-b from-yellow-100 via-amber-100 to-orange-100 flex flex-col">
      {/* Header */}
      <div className="bg-gradient-to-r from-sky-400 to-blue-500 text-white p-8 flex items-center justify-between shadow-2xl rounded-b-3xl">
        <button
          onClick={onBackToHome}
          className="relative overflow-hidden text-white hover:text-yellow-200 transition-all text-2xl font-bold px-6 py-3 rounded-2xl hover:bg-white/20 transform hover:scale-105 group"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-500"></div>
          <span className="relative">← Back</span>
        </button>
        <h1 className="text-3xl font-bold">{getGameTitle()}</h1>
        <div className="w-8"></div> {/* Spacer for centering */}
      </div>

      {/* Messages */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex ${message.isUser ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-xs lg:max-w-md px-8 py-6 rounded-3xl ${
                message.isUser
                  ? 'bg-gradient-to-r from-sky-400 to-blue-500 text-white shadow-lg border-4 border-sky-300'
                  : 'bg-white text-yellow-800 shadow-lg border-4 border-yellow-200'
              }`}
            >
              <div className="flex items-center space-x-3 mb-2">
                <span className="text-2xl">{message.isUser ? '👤' : '🤖'}</span>
                <span className="text-sm font-semibold opacity-80">{message.isUser ? 'You' : 'Learning Buddy'}</span>
              </div>
              <p className="text-lg font-semibold">{message.text}</p>
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white text-yellow-800 shadow-lg px-8 py-6 rounded-3xl border-4 border-yellow-200">
              <div className="flex items-center space-x-3 mb-2">
                <span className="text-2xl">🤖</span>
                <span className="text-sm font-semibold opacity-80">Learning Buddy</span>
              </div>
              <div className="flex space-x-3">
                <div className="w-4 h-4 bg-yellow-400 rounded-full animate-bounce"></div>
                <div className="w-4 h-4 bg-yellow-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-4 h-4 bg-yellow-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Voice Status */}
      {inputMode === 'voice' && isListening && (
        <div className="px-6 py-4 bg-gradient-to-r from-purple-500 to-indigo-600 text-white text-center">
          <div className="flex items-center justify-center space-x-3">
            <div className="flex space-x-1">
              <div className="w-3 h-3 bg-white rounded-full animate-pulse"></div>
              <div className="w-3 h-3 bg-white rounded-full animate-pulse" style={{ animationDelay: '0.1s' }}></div>
              <div className="w-3 h-3 bg-white rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
            </div>
            <span className="text-lg font-semibold">🎤 Listening... Speak now!</span>
          </div>
        </div>
      )}

      {/* Input Mode Toggle */}
      {speechAvailable && (
        <div className="px-8 pt-4">
          <div className="flex justify-center space-x-4">
            <button
              onClick={handleKeyboardInput}
              className={`px-6 py-3 rounded-2xl font-bold transition-all transform hover:scale-105 ${
                inputMode === 'keyboard'
                  ? 'bg-gradient-to-r from-yellow-400 to-yellow-500 text-yellow-900 shadow-lg'
                  : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
              }`}
            >
              ⌨️ Type
            </button>
            <button
              onClick={handleVoiceInput}
              disabled={isLoading}
              className={`px-6 py-3 rounded-2xl font-bold transition-all transform hover:scale-105 ${
                inputMode === 'voice'
                  ? 'bg-gradient-to-r from-sky-400 to-blue-500 text-white shadow-lg'
                  : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
              } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              🎤 Voice
            </button>
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="p-8 bg-white/95 border-t-4 border-yellow-300">
        <form onSubmit={handleSubmit} className="flex space-x-3">
          <input
            ref={inputRef}
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={inputMode === 'voice' && isListening ? "🎤 Listening... Speak now!" : "Type your answer..."}
            className="flex-1 px-10 py-8 border-4 border-yellow-300 rounded-[1.5rem] focus:outline-none focus:ring-4 focus:ring-yellow-400 focus:border-yellow-500 text-2xl font-bold shadow-lg transition-all duration-300 hover:shadow-xl bg-white"
            disabled={isLoading || (inputMode === 'voice' && isListening)}
          />
          
          {speechAvailable && inputMode === 'voice' && (
            <button
              type="button"
              onClick={handleVoiceInput}
              disabled={isLoading}
              className={`relative overflow-hidden px-10 py-8 rounded-[1.5rem] text-white font-bold transition-all text-4xl shadow-2xl transform hover:scale-105 ${
                isListening
                  ? 'bg-gradient-to-br from-red-400 via-pink-400 to-rose-400 hover:from-red-500 hover:via-pink-500 hover:to-rose-500 animate-pulse'
                  : 'bg-gradient-to-br from-sky-400 to-blue-500 hover:from-sky-500 hover:to-blue-600'
              } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''} group`}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
              <span className="relative">{isListening ? '🎤' : '🎤'}</span>
            </button>
          )}
          
          <button
            type="submit"
            disabled={isLoading || !inputText.trim() || (inputMode === 'voice' && isListening)}
            className="relative overflow-hidden px-12 py-8 bg-gradient-to-br from-yellow-400 to-yellow-500 hover:from-yellow-500 hover:to-yellow-600 disabled:opacity-50 disabled:cursor-not-allowed text-yellow-900 rounded-[1.5rem] font-bold transition-all text-3xl shadow-2xl transform hover:scale-105 group"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
            <span className="relative">Send</span>
          </button>
        </form>
        
        {!speechAvailable && (
          <p className="text-sm text-yellow-700 mt-3 text-center font-medium">
            Voice input not available in this browser. You can type your answers!
          </p>
        )}
        
        {inputMode === 'voice' && !isListening && speechAvailable && (
          <p className="text-sm text-sky-600 mt-3 text-center font-medium">
            🎤 Voice mode is ready! Click the microphone button to start speaking.
          </p>
        )}
      </div>
    </div>
  );
} 