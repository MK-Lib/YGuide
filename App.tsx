import React, { useState } from 'react';
import Navigation from './components/Navigation';
import ChatInterface from './components/ChatInterface';
import Recommendations from './components/Recommendations';
import WeatherWidget from './components/WeatherWidget';
import EmergencyContacts from './components/EmergencyContacts';
import ItineraryPlanner from './components/ItineraryPlanner';
import { MapPin, Sparkles } from 'lucide-react';

function App() {
  const [activeTab, setActiveTab] = useState('chat');
  const [currentLocation] = useState('Paris, France');

  const renderContent = () => {
    switch (activeTab) {
      case 'chat':
        return <ChatInterface />;
      case 'recommendations':
        return <Recommendations />;
      case 'itinerary':
        return <ItineraryPlanner />;
      case 'emergency':
        return <EmergencyContacts />;
      default:
        return <ChatInterface />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md shadow-lg border-b border-white/20 sticky top-0 z-50">
        <div className="max-w-md mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900">TravelAI</h1>
                <p className="text-xs text-gray-600">Your personal concierge</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <MapPin className="w-4 h-4" />
              <span className="font-medium">{currentLocation}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Weather Widget */}
      <div className="max-w-md mx-auto px-4 py-2">
        <WeatherWidget />
      </div>

      {/* Main Content */}
      <main className="max-w-md mx-auto px-4 pb-20">
        {renderContent()}
      </main>

      {/* Bottom Navigation */}
      <Navigation activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
}

export default App;