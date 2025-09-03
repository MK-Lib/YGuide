import React from 'react';
import { Phone, MapPin, AlertTriangle, Guitar as Hospital, Shield, Globe } from 'lucide-react';

interface Contact {
  id: string;
  name: string;
  number: string;
  description: string;
  icon: React.ElementType;
  color: string;
}

const EmergencyContacts: React.FC = () => {
  const contacts: Contact[] = [
    {
      id: '1',
      name: 'Emergency Services',
      number: '112',
      description: 'Police, Fire, Medical emergencies',
      icon: AlertTriangle,
      color: 'bg-red-500',
    },
    {
      id: '2',
      name: 'Police',
      number: '17',
      description: 'Police emergency line',
      icon: Shield,
      color: 'bg-blue-600',
    },
    {
      id: '3',
      name: 'Medical Emergency',
      number: '15',
      description: 'SAMU medical emergency',
      icon: Hospital,
      color: 'bg-green-600',
    },
    {
      id: '4',
      name: 'Tourist Hotline',
      number: '+33 1 42 96 70 00',
      description: '24/7 tourist assistance in multiple languages',
      icon: Globe,
      color: 'bg-purple-600',
    },
  ];

  const importantInfo = [
    {
      title: 'Your Embassy',
      content: 'Contact your embassy if you lose your passport or need consular assistance',
      icon: Globe,
    },
    {
      title: 'Nearest Hospital',
      content: 'Hôpital Européen Georges-Pompidou - 2.3 km away',
      icon: Hospital,
    },
    {
      title: 'Police Station',
      content: '6th Arrondissement Police - 800m away',
      icon: Shield,
    },
  ];

  return (
    <div className="py-6 space-y-6">
      {/* Alert Banner */}
      <div className="bg-red-50 border border-red-200 rounded-2xl p-4">
        <div className="flex items-center gap-3">
          <AlertTriangle className="w-6 h-6 text-red-600" />
          <div>
            <h3 className="font-bold text-red-900">Emergency Information</h3>
            <p className="text-sm text-red-700">Save these numbers to your phone for quick access</p>
          </div>
        </div>
      </div>

      {/* Emergency Contacts */}
      <div className="space-y-3">
        <h2 className="text-xl font-bold text-gray-900">Emergency Contacts</h2>
        {contacts.map((contact) => {
          const Icon = contact.icon;
          return (
            <div
              key={contact.id}
              className="bg-white rounded-2xl p-4 shadow-md border border-gray-100 hover:shadow-lg transition-all duration-200"
            >
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 ${contact.color} rounded-full flex items-center justify-center`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900">{contact.name}</h3>
                  <p className="text-sm text-gray-600 mb-2">{contact.description}</p>
                  <a
                    href={`tel:${contact.number}`}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg text-sm font-medium hover:from-blue-700 hover:to-purple-700 transition-all duration-200"
                  >
                    <Phone className="w-4 h-4" />
                    {contact.number}
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Important Information */}
      <div className="space-y-3">
        <h2 className="text-xl font-bold text-gray-900">Important Information</h2>
        {importantInfo.map((info, index) => {
          const Icon = info.icon;
          return (
            <div
              key={index}
              className="bg-white rounded-2xl p-4 shadow-md border border-gray-100"
            >
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Icon className="w-4 h-4 text-gray-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">{info.title}</h3>
                  <p className="text-sm text-gray-600">{info.content}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Location Services */}
      <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4">
        <div className="flex items-center gap-3 mb-3">
          <MapPin className="w-6 h-6 text-blue-600" />
          <h3 className="font-bold text-blue-900">Share Your Location</h3>
        </div>
        <p className="text-sm text-blue-700 mb-3">
          In case of emergency, emergency services can locate you faster if you share your location
        </p>
        <button className="w-full bg-blue-600 text-white rounded-xl py-2 px-4 font-medium hover:bg-blue-700 transition-colors duration-200">
          Enable Location Services
        </button>
      </div>
    </div>
  );
};

export default EmergencyContacts;