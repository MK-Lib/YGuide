import React from 'react';
import { Cloud, Sun, Droplets, Wind, Thermometer } from 'lucide-react';

const WeatherWidget: React.FC = () => {
  return (
    <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl p-4 text-white shadow-lg">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Cloud className="w-8 h-8 text-white/80" />
            <Sun className="w-4 h-4 text-yellow-300 absolute -top-1 -right-1" />
          </div>
          <div>
            <p className="text-2xl font-bold">18°C</p>
            <p className="text-sm text-blue-100">Partly Cloudy</p>
          </div>
        </div>
        
        <div className="text-right">
          <p className="text-sm text-blue-100">Today</p>
          <p className="text-lg font-semibold">22° / 14°</p>
        </div>
      </div>
      
      <div className="flex justify-between mt-4 pt-3 border-t border-white/20">
        <div className="flex items-center gap-2 text-sm">
          <Droplets className="w-4 h-4 text-blue-200" />
          <span>20% rain</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Wind className="w-4 h-4 text-blue-200" />
          <span>12 km/h</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Thermometer className="w-4 h-4 text-blue-200" />
          <span>Feels 19°C</span>
        </div>
      </div>
    </div>
  );
};

export default WeatherWidget;