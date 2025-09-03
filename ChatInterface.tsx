import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Mic, Camera, MapPin } from 'lucide-react';

interface Message {
  id: string;
  type: 'user' | 'ai';
  content: string;
  timestamp: Date;
}

const ChatInterface: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'ai',
      content: "Hello! I'm your personal travel concierge for Paris. I can help you find amazing restaurants, plan your itinerary, answer questions about local customs, or assist with anything else you need. What would you like to explore today?",
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputValue,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    // Simulate AI response
    setTimeout(() => {
      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: getAIResponse(inputValue),
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, aiResponse]);
      setIsTyping(false);
    }, 1500);
  };

  const getAIResponse = (input: string): string => {
    const lowerInput = input.toLowerCase();
    
    if (lowerInput.includes('restaurant') || lowerInput.includes('food') || lowerInput.includes('eat')) {
      return "I recommend Le Comptoir du Relais for authentic French bistro cuisine, or if you're looking for something more upscale, try L'Ami Jean. For a romantic dinner, consider Le Train Bleu at Gare de Lyon - it's absolutely stunning! Would you like specific details about any of these, or shall I suggest restaurants based on your preferred cuisine type?";
    }
    
    if (lowerInput.includes('museum') || lowerInput.includes('art') || lowerInput.includes('culture')) {
      return "Paris has incredible museums! The Louvre is a must-see, but I recommend booking a timed entry ticket. For a more intimate experience, try Musée Rodin with its beautiful gardens. The Musée d'Orsay has the world's finest collection of Impressionist art. Would you like me to help you plan a museum route or book tickets?";
    }
    
    if (lowerInput.includes('weather') || lowerInput.includes('rain') || lowerInput.includes('temperature')) {
      return "Currently it's 18°C with partly cloudy skies. There's a 20% chance of light rain this afternoon, so I'd recommend bringing a light jacket. The weather is perfect for walking around Montmartre or exploring the Latin Quarter. Would you like indoor activity suggestions just in case?";
    }
    
    if (lowerInput.includes('transport') || lowerInput.includes('metro') || lowerInput.includes('taxi')) {
      return "The Paris Metro is efficient and affordable - get a Navigo week pass if you're staying more than 3 days. For quick trips, use Citymapper app for real-time directions. Taxis are available but can be pricey during peak hours. Would you like specific route suggestions to your planned destinations?";
    }
    
    return "That's a great question! I can help you with restaurant recommendations, tourist attractions, transportation, local customs, weather updates, emergency assistance, or planning your daily itinerary. What specific aspect of your Paris experience would you like assistance with?";
  };

  const quickActions = [
    { icon: MapPin, label: 'Nearby attractions', action: 'Show me attractions within walking distance' },
    { icon: Camera, label: 'Photo spots', action: 'Where are the best photo spots in Paris?' },
    { icon: Mic, label: 'Voice message', action: '' },
  ];

  return (
    <div className="h-[calc(100vh-180px)] flex flex-col">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto py-4 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-3 ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {message.type === 'ai' && (
              <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                <Bot className="w-4 h-4 text-white" />
              </div>
            )}
            
            <div
              className={`max-w-[80%] p-3 rounded-2xl ${
                message.type === 'user'
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-br-md'
                  : 'bg-white shadow-md border border-gray-100 rounded-bl-md'
              }`}
            >
              <p className={`text-sm leading-relaxed ${message.type === 'user' ? 'text-white' : 'text-gray-800'}`}>
                {message.content}
              </p>
              <p className={`text-xs mt-2 ${message.type === 'user' ? 'text-blue-100' : 'text-gray-500'}`}>
                {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
            
            {message.type === 'user' && (
              <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center flex-shrink-0">
                <User className="w-4 h-4 text-gray-600" />
              </div>
            )}
          </div>
        ))}
        
        {isTyping && (
          <div className="flex gap-3 justify-start">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <div className="bg-white p-3 rounded-2xl rounded-bl-md shadow-md">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Actions */}
      <div className="py-3 border-b border-gray-200">
        <div className="flex gap-2 overflow-x-auto pb-2">
          {quickActions.map((action, index) => {
            const Icon = action.icon;
            return (
              <button
                key={index}
                onClick={() => action.action && setInputValue(action.action)}
                className="flex items-center gap-2 bg-white/80 backdrop-blur-sm border border-gray-200 rounded-full px-4 py-2 text-sm font-medium text-gray-700 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-all duration-200 whitespace-nowrap"
              >
                <Icon className="w-4 h-4" />
                {action.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Input Area */}
      <div className="py-4">
        <div className="flex gap-3 items-end">
          <div className="flex-1 bg-white rounded-2xl border border-gray-200 shadow-sm focus-within:border-blue-400 focus-within:shadow-md transition-all duration-200">
            <textarea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask me anything about your trip..."
              className="w-full px-4 py-3 bg-transparent border-none outline-none resize-none text-gray-800 placeholder-gray-500"
              rows={1}
              onKeyPress={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
            />
          </div>
          <button
            onClick={handleSendMessage}
            disabled={!inputValue.trim()}
            className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:transform-none"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;