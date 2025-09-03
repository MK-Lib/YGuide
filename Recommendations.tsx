import React, { useState } from 'react';
import { Star, MapPin, Clock, Heart, ExternalLink } from 'lucide-react';

interface Recommendation {
  id: string;
  name: string;
  category: string;
  rating: number;
  distance: string;
  description: string;
  image: string;
  isOpen: boolean;
  priceLevel: number;
}

const Recommendations: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  const categories = [
    { id: 'all', label: 'All', emoji: '🎯' },
    { id: 'restaurants', label: 'Dining', emoji: '🍽️' },
    { id: 'attractions', label: 'Sights', emoji: '🏛️' },
    { id: 'shopping', label: 'Shopping', emoji: '🛍️' },
    { id: 'nightlife', label: 'Nightlife', emoji: '🌙' },
  ];

  const recommendations: Recommendation[] = [
    {
      id: '1',
      name: 'Eiffel Tower',
      category: 'attractions',
      rating: 4.8,
      distance: '1.2 km',
      description: 'Iconic iron lattice tower and symbol of Paris with breathtaking city views',
      image: 'https://images.pexels.com/photos/338515/pexels-photo-338515.jpeg',
      isOpen: true,
      priceLevel: 2,
    },
    {
      id: '2',
      name: 'Le Comptoir du Relais',
      category: 'restaurants',
      rating: 4.6,
      distance: '800 m',
      description: 'Authentic French bistro serving traditional cuisine in a cozy atmosphere',
      image: 'https://images.pexels.com/photos/262978/pexels-photo-262978.jpeg',
      isOpen: true,
      priceLevel: 3,
    },
    {
      id: '3',
      name: 'Louvre Museum',
      category: 'attractions',
      rating: 4.7,
      distance: '2.1 km',
      description: "World's largest art museum featuring the Mona Lisa and countless masterpieces",
      image: 'https://images.pexels.com/photos/2675034/pexels-photo-2675034.jpeg',
      isOpen: false,
      priceLevel: 2,
    },
    {
      id: '4',
      name: 'Galeries Lafayette',
      category: 'shopping',
      rating: 4.4,
      distance: '1.5 km',
      description: 'Luxury department store with stunning Art Nouveau architecture',
      image: 'https://images.pexels.com/photos/1124462/pexels-photo-1124462.jpeg',
      isOpen: true,
      priceLevel: 4,
    },
  ];

  const filteredRecommendations = selectedCategory === 'all' 
    ? recommendations 
    : recommendations.filter(rec => rec.category === selectedCategory);

  const toggleFavorite = (id: string) => {
    setFavorites(prev => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(id)) {
        newFavorites.delete(id);
      } else {
        newFavorites.add(id);
      }
      return newFavorites;
    });
  };

  const getPriceLevel = (level: number) => {
    return '€'.repeat(level) + '€'.repeat(4 - level).replace(/€/g, '·');
  };

  return (
    <div className="py-6 space-y-6">
      {/* Hero Section */}
      <div className="relative h-48 rounded-2xl overflow-hidden shadow-xl">
        <img
          src="https://images.pexels.com/photos/161853/paris-france-tower-eiffel-161853.jpeg"
          alt="Paris cityscape"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
        <div className="absolute bottom-4 left-4 text-white">
          <h2 className="text-2xl font-bold mb-1">Discover Paris</h2>
          <p className="text-sm opacity-90">Curated recommendations just for you</p>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => setSelectedCategory(category.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 whitespace-nowrap ${
              selectedCategory === category.id
                ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                : 'bg-white border border-gray-200 text-gray-700 hover:border-blue-300 hover:text-blue-700'
            }`}
          >
            <span>{category.emoji}</span>
            {category.label}
          </button>
        ))}
      </div>

      {/* Recommendations Grid */}
      <div className="space-y-4">
        {filteredRecommendations.map((rec) => (
          <div
            key={rec.id}
            className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
          >
            <div className="relative h-48">
              <img
                src={rec.image}
                alt={rec.name}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => toggleFavorite(rec.id)}
                className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 ${
                  favorites.has(rec.id)
                    ? 'bg-red-500 text-white'
                    : 'bg-white/80 backdrop-blur-sm text-gray-600 hover:bg-white'
                }`}
              >
                <Heart className={`w-4 h-4 ${favorites.has(rec.id) ? 'fill-current' : ''}`} />
              </button>
              <div className="absolute bottom-3 left-3">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  rec.isOpen
                    ? 'bg-green-500 text-white'
                    : 'bg-red-500 text-white'
                }`}>
                  {rec.isOpen ? 'Open' : 'Closed'}
                </span>
              </div>
            </div>
            
            <div className="p-4">
              <div className="flex items-start justify-between mb-2">
                <h3 className="text-lg font-bold text-gray-900">{rec.name}</h3>
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-yellow-400 fill-current" />
                  <span className="text-sm font-medium text-gray-700">{rec.rating}</span>
                </div>
              </div>
              
              <p className="text-sm text-gray-600 mb-3 leading-relaxed">{rec.description}</p>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    <span>{rec.distance}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    <span>{getPriceLevel(rec.priceLevel)}</span>
                  </div>
                </div>
                
                <button className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors duration-200">
                  <ExternalLink className="w-3 h-3" />
                  Details
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Recommendations;