import React, { useState } from 'react';
import { Plus, Clock, MapPin, Edit, Trash2, Check } from 'lucide-react';

interface ItineraryItem {
  id: string;
  time: string;
  title: string;
  location: string;
  notes?: string;
  completed: boolean;
}

const ItineraryPlanner: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [itineraryItems, setItineraryItems] = useState<ItineraryItem[]>([
    {
      id: '1',
      time: '09:00',
      title: 'Visit Louvre Museum',
      location: 'Rue de Rivoli, 75001 Paris',
      notes: 'Pre-booked tickets, meet at main entrance',
      completed: false,
    },
    {
      id: '2',
      time: '12:30',
      title: 'Lunch at Le Comptoir du Relais',
      location: '9 Carrefour de l\'Odéon, 75006 Paris',
      notes: 'Reservation under Smith',
      completed: false,
    },
    {
      id: '3',
      time: '15:00',
      title: 'Seine River Cruise',
      location: 'Port de la Bourdonnais',
      completed: true,
    },
  ]);

  const [newItem, setNewItem] = useState({
    time: '',
    title: '',
    location: '',
    notes: '',
  });
  const [showAddForm, setShowAddForm] = useState(false);

  const toggleItemCompleted = (id: string) => {
    setItineraryItems(prev =>
      prev.map(item =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
  };

  const addNewItem = () => {
    if (!newItem.time || !newItem.title) return;

    const item: ItineraryItem = {
      id: Date.now().toString(),
      time: newItem.time,
      title: newItem.title,
      location: newItem.location,
      notes: newItem.notes || undefined,
      completed: false,
    };

    setItineraryItems(prev => [...prev, item].sort((a, b) => a.time.localeCompare(b.time)));
    setNewItem({ time: '', title: '', location: '', notes: '' });
    setShowAddForm(false);
  };

  const deleteItem = (id: string) => {
    setItineraryItems(prev => prev.filter(item => item.id !== id));
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div className="py-6 space-y-6">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Your Itinerary</h2>
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="bg-white border border-gray-200 rounded-xl px-4 py-2 text-gray-700 font-medium shadow-sm focus:border-blue-400 focus:outline-none"
        />
        <p className="text-sm text-gray-600 mt-2">{formatDate(selectedDate)}</p>
      </div>

      {/* Progress Overview */}
      <div className="bg-white rounded-2xl p-4 shadow-md border border-gray-100">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-gray-900">Today's Progress</h3>
          <span className="text-sm text-gray-600">
            {itineraryItems.filter(item => item.completed).length} of {itineraryItems.length} completed
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-gradient-to-r from-green-500 to-blue-500 h-2 rounded-full transition-all duration-500"
            style={{
              width: `${(itineraryItems.filter(item => item.completed).length / itineraryItems.length) * 100}%`
            }}
          ></div>
        </div>
      </div>

      {/* Itinerary Items */}
      <div className="space-y-3">
        {itineraryItems.map((item, index) => (
          <div
            key={item.id}
            className={`bg-white rounded-2xl p-4 shadow-md border transition-all duration-200 ${
              item.completed
                ? 'border-green-200 bg-green-50/50'
                : 'border-gray-100 hover:shadow-lg'
            }`}
          >
            <div className="flex items-start gap-3">
              <button
                onClick={() => toggleItemCompleted(item.id)}
                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
                  item.completed
                    ? 'bg-green-500 border-green-500 text-white'
                    : 'border-gray-300 hover:border-blue-400'
                }`}
              >
                {item.completed && <Check className="w-3 h-3" />}
              </button>
              
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="w-4 h-4 text-gray-500" />
                  <span className="text-sm font-medium text-gray-600">{item.time}</span>
                </div>
                
                <h3 className={`font-bold mb-1 ${item.completed ? 'text-gray-500 line-through' : 'text-gray-900'}`}>
                  {item.title}
                </h3>
                
                {item.location && (
                  <div className="flex items-center gap-2 mb-2">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-600">{item.location}</span>
                  </div>
                )}
                
                {item.notes && (
                  <p className="text-sm text-gray-600 italic">{item.notes}</p>
                )}
              </div>
              
              <div className="flex gap-2">
                <button className="w-8 h-8 text-gray-400 hover:text-blue-600 transition-colors duration-200">
                  <Edit className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => deleteItem(item.id)}
                  className="w-8 h-8 text-gray-400 hover:text-red-600 transition-colors duration-200"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add New Item */}
      {showAddForm ? (
        <div className="bg-white rounded-2xl p-4 shadow-md border border-gray-100">
          <h3 className="font-bold text-gray-900 mb-4">Add New Activity</h3>
          <div className="space-y-3">
            <div className="flex gap-3">
              <input
                type="time"
                value={newItem.time}
                onChange={(e) => setNewItem(prev => ({ ...prev, time: e.target.value }))}
                className="px-3 py-2 border border-gray-200 rounded-xl focus:border-blue-400 focus:outline-none"
              />
              <input
                type="text"
                placeholder="Activity title"
                value={newItem.title}
                onChange={(e) => setNewItem(prev => ({ ...prev, title: e.target.value }))}
                className="flex-1 px-3 py-2 border border-gray-200 rounded-xl focus:border-blue-400 focus:outline-none"
              />
            </div>
            <input
              type="text"
              placeholder="Location (optional)"
              value={newItem.location}
              onChange={(e) => setNewItem(prev => ({ ...prev, location: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:border-blue-400 focus:outline-none"
            />
            <textarea
              placeholder="Notes (optional)"
              value={newItem.notes}
              onChange={(e) => setNewItem(prev => ({ ...prev, notes: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:border-blue-400 focus:outline-none resize-none"
              rows={2}
            />
            <div className="flex gap-2">
              <button
                onClick={addNewItem}
                className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl py-2 px-4 font-medium hover:from-blue-700 hover:to-purple-700 transition-all duration-200"
              >
                Add Activity
              </button>
              <button
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors duration-200"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setShowAddForm(true)}
          className="w-full bg-white border-2 border-dashed border-gray-300 rounded-2xl p-4 text-gray-600 hover:border-blue-400 hover:text-blue-600 transition-all duration-200 flex items-center justify-center gap-2"
        >
          <Plus className="w-5 h-5" />
          <span className="font-medium">Add New Activity</span>
        </button>
      )}

      {/* AI Suggestions */}
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-2xl p-4">
        <h3 className="font-bold text-gray-900 mb-2">AI Suggestions</h3>
        <p className="text-sm text-gray-700 mb-3">
          Based on your current itinerary, I recommend adding a visit to Sainte-Chapelle after the Louvre - it's nearby and the stained glass is breathtaking!
        </p>
        <button className="text-sm font-medium text-purple-600 hover:text-purple-700 transition-colors duration-200">
          Add to itinerary →
        </button>
      </div>
    </div>
  );
};

export default ItineraryPlanner;