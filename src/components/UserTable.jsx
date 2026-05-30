// UserTable.jsx
import React from 'react';
import { Loader } from 'lucide-react'; 

// --- Helper Function: Formats ISO Date String to DD/MM/YYYY (Indian Format) ---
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
        // Fallback if date is invalid (e.g., if the raw API string is used)
        return dateString.substring(0, 10) || 'N/A';
    }
};

// UserTableRow component: Renders a single row in the table.
const UserTableRow = ({ user, onViewDetails }) => (
  <tr key={user._id} className="hover:bg-gray-50">
    <td className="px-6 py-4">
      <div className="text-sm font-medium text-gray-900">{user.name}</div>
      <div className="text-xs text-gray-500">Donations: {user.donationCount || 0}</div>
    </td>
    <td className="px-6 py-4">
      <div className="text-sm text-gray-900">{user.email}</div>
      <div className="text-sm text-gray-500">{user.phoneNumber || 'N/A'}</div>
    </td>
    <td className="px-6 py-4">
      <span className="inline-flex px-3 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
        {user.bloodType || 'N/A'}
      </span>
    </td>
    <td className="px-6 py-4 text-sm text-gray-500">
        {/* Uses the lastDonation field fetched via MongoDB Aggregation */}
        {formatDate(user.lastDonation)} 
    </td>
    <td className="px-6 py-4">
      <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${
        user.isAvailableDonor ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"
      }`}>
        {user.isAvailableDonor ? "Available" : "Unavailable"}
      </span>
    </td>
    <td className="px-6 py-4 text-sm">
      <button 
        onClick={() => onViewDetails(user)}
        className="text-red-600 hover:text-red-900 font-medium"
      >
        View Details
      </button>
    </td>
  </tr>
);

// UserTable component: Manages table structure and filtering.
export default function UserTable({ users, searchTerm, onViewDetails, isLoading }) {
  const lowerCaseSearchTerm = searchTerm.toLowerCase();

  // Defensive Filtering: Checks if fields exist before calling toLowerCase()
  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(lowerCaseSearchTerm) ||
    user.email.toLowerCase().includes(lowerCaseSearchTerm) ||
    (user.bloodType && user.bloodType.toLowerCase().includes(lowerCaseSearchTerm))
  );
  
  // Handle case where filtering results in no users
  if (filteredUsers.length === 0 && !isLoading) {
    return (
        <div className="bg-white rounded-lg border border-gray-200 p-8 text-center text-gray-500">
            No donors match your search on this page.
        </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 relative overflow-hidden">
        {/* Loading Overlay */}
        {isLoading && (
            <div className="absolute inset-0 bg-white bg-opacity-70 flex justify-center items-center z-10">
                <Loader className="w-8 h-8 text-red-600 animate-spin" />
            </div>
        )}

      <table className="w-full">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-200">
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Donor Name / Donations</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Blood Type</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Donation</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Availability</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {filteredUsers.map((user) => (
            <UserTableRow key={user._id} user={user} onViewDetails={onViewDetails} />
          ))}
        </tbody>
      </table>
    </div>
  );
}