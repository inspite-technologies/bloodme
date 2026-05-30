// UserDetailsModal.jsx
import React from 'react';
import { X, Mail, Phone, MapPin, Calendar, Droplet, Activity } from 'lucide-react';

// --- Helper Function: Formats ISO Date String to DD/MM/YYYY (Indian Format) ---
// This function ensures the date fetched from the API (user.lastDonation) is displayed correctly.
const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    
    try {
        const date = new Date(dateString);
        
        // Use 'en-IN' locale for DD/MM/YYYY format with two-digit day/month
        return date.toLocaleDateString('en-IN', { 
            year: 'numeric', 
            month: '2-digit', 
            day: '2-digit'    
        });
        
    } catch (e) {
        // Fallback if date is invalid or just the date part of the string
        return dateString.substring(0, 10) || 'N/A';
    }
};


export default function UserDetailsModal({ user, onClose }) {
  if (!user) return null;

  // Destructure fields with N/A fallbacks for cleaner rendering
  const {
    name, 
    email = 'N/A', 
    phoneNumber = 'N/A', // 👈 Phone number field
    bloodType = 'N/A',
    donationCount = 0, // 👈 Total donation count field
    lastDonation, // 👈 Last donation date field
    isAvailableDonor, 
    address = 'N/A', 
    weight = 'N/A', 
    height = 'N/A',
    lastCheckup = 'N/A'
  } = user;
    
  // Format the last donation date using the helper function
  const formattedLastDonation = formatDate(lastDonation);


  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Donor Information</h2>
          <button 
            onClick={onClose} 
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Name & Blood Type Header */}
          <div className="flex items-start justify-between mb-6 pb-6 border-b border-gray-100">
            <div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">{name}</h3>
              <div className="flex items-center gap-2">
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold ${
                  isAvailableDonor 
                    ? "bg-green-100 text-green-800" 
                    : "bg-yellow-100 text-yellow-800"
                }`}>
                  {isAvailableDonor ? "Available" : "Unavailable"}
                </span>
            </div>
            </div>
            <div className="flex items-center justify-center w-16 h-16 rounded-full bg-red-50">
              <Droplet className="w-8 h-8 text-red-600" />
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {/* Blood Type */}
            <div className="flex items-start gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-red-50">
                <Droplet className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 mb-1">Blood Type</p>
                <p className="text-base font-semibold text-gray-900">{bloodType}</p>
              </div>
            </div>

            {/* Donation Count (Total Donations) */}
            <div className="flex items-start gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-blue-50">
                <Activity className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 mb-1">Total Donations</p>
                <p className="text-base font-semibold text-gray-900">{donationCount}</p> 
              </div>
            </div>

            {/* Last Donation */}
            <div className="flex items-start gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-purple-50">
                <Calendar className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 mb-1">Last Donation</p>
                <p className="text-base font-semibold text-gray-900">{formattedLastDonation}</p> 
              </div>
            </div>

           
          </div>

          {/* Contact Information */}
          <div className="space-y-3 mb-6 pt-6 border-t border-gray-100">
            <h4 className="text-sm font-semibold text-gray-700 uppercase mb-3">Contact Information</h4>
            
            <div className="flex items-center gap-3 text-gray-700">
              <Mail className="w-5 h-5 text-gray-400" />
              <span className="text-sm">{email}</span>
            </div>

            <div className="flex items-center gap-3 text-gray-700">
              <Phone className="w-5 h-5 text-gray-400" />
              <span className="text-sm">{phoneNumber}</span> {/* 👈 Phone number display */}
            </div>

{/*             <div className="flex items-start gap-3 text-gray-700">
              <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
              <span className="text-sm">{address}</span>
            </div> */}
          </div>

          {/* Health Information */}
          <div className="pt-6 border-t border-gray-100">
            <h4 className="text-sm font-semibold text-gray-700 uppercase mb-3">Health Information</h4>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm text-gray-700">
                <span className="font-medium">Weight:</span> {weight}
              </p>
               <p className="text-sm text-gray-700">
                <span className="font-medium">Height:</span> {height}
              </p>
            </div>
          </div>
        </div>

       
      </div>
    </div>
  );
}