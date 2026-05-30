import React, { useState, useEffect } from 'react';
import {
  Users,
  Building2,
  LogOut,
  Search,
  Filter,
  Image,
  Loader,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

// API Services
import { getAllUsers } from '../services/userAPI.js';
import { getAllOrganizations } from '../services/organizationAPI.js';
import { getAllBanners } from '../services/bannerAPI.js';
import { BloodCount } from '../services/requestAPI.js';

// Components
import UserTable from './UserTable';
import UserDetailsModal from './UserDetailsModal';
import OrganizationTable from './OrganizationTable';
import BannerTable from './BannerTable';

const API_LIMIT = 6;

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("users");
  const [searchTerm, setSearchTerm] = useState("");

  // User modal
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  // Users state
  const [apiUsers, setApiUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);

  // Organizations state
  const [apiOrganizations, setApiOrganizations] = useState([]);
  const [isOrgLoading, setIsOrgLoading] = useState(false);
  const [currentOrgPage, setCurrentOrgPage] = useState(1);
  const [totalOrgPages, setTotalOrgPages] = useState(1);
  const [totalOrganizationsCount, setTotalOrganizationsCount] = useState(0);

  // Banners state
  const [banners, setBanners] = useState([]);
  const [totalBannersCount, setTotalBannersCount] = useState(0);

  // Blood units
  const [bloodUnits, setBloodUnits] = useState(0);

  // Auth token (stored in memory instead of localStorage)
  const [authToken, setAuthToken] = useState(null);

  // Stats state
  const [stats, setStats] = useState([
    { label: "Total Donors", value: "..." },
    { label: "Total Organizations", value: "..." },
    { label: "Total Banners", value: "..." },
    { label: "Blood Units Collected (LTD)", value: "..." }
  ]);

  // ===================== LOGOUT HANDLER =====================
  const handleLogout = async () => {
    try {
      // Clear the auth token from state
      setAuthToken(null);

      // Clear token from persistent storage (if using window.storage)
      try {
        const result = await window.storage.delete('authToken');
        console.log('Token deletion result:', result);
      } catch (storageError) {
        console.error('Storage deletion error:', storageError);
      }

      // Also clear from localStorage if it was stored there
      try {
        localStorage.removeItem('token');
        localStorage.removeItem('authToken');
      } catch (localStorageError) {
        console.error('localStorage removal error:', localStorageError);
      }

      // Clear any other sensitive data from state
      setApiUsers([]);
      setApiOrganizations([]);
      setBanners([]);
      setSelectedUser(null);

      // Show success message
      console.log('Logout complete, redirecting...');

      // Navigate to login page
      // If you're using React Router: navigate('/');
      // Otherwise use window.location:
      window.location.href = '/';
    } catch (error) {
      console.error('Error during logout:', error);
      // Still redirect even if storage clear fails
      window.location.href = '/';
    }
  };

  // ===================== FETCH USERS =====================
  const fetchUsers = async (page, search) => {
    setIsLoading(true);
    try {
      const data = await getAllUsers(page, API_LIMIT, search);
      setApiUsers(data.users || []);
      setCurrentPage(data.currentPage || 1);
      setTotalPages(data.totalPages || 1);
      setTotalUsers(data.totalUsers || 0);
    } catch (e) {
      console.error("Failed to fetch users:", e);
      setApiUsers([]);
      setCurrentPage(1);
      setTotalPages(1);
      setTotalUsers(0);
    } finally {
      setIsLoading(false);
    }
  };

  // ===================== FETCH ORGANIZATIONS =====================
  const fetchOrganizations = async (page, search) => {
    setIsOrgLoading(true);
    try {
      const data = await getAllOrganizations(page, API_LIMIT, search);
      setApiOrganizations(data.data || []);
      setCurrentOrgPage(data.page || 1);
      setTotalOrgPages(data.pages || 1);
      setTotalOrganizationsCount(data.total || 0);
    } catch (e) {
      console.error("Failed to fetch organizations:", e);
      setApiOrganizations([]);
      setCurrentOrgPage(1);
      setTotalOrgPages(1);
      setTotalOrganizationsCount(0);
    } finally {
      setIsOrgLoading(false);
    }
  };

  // ===================== FETCH BANNERS =====================
  const fetchBanners = async () => {
    try {
      const data = await getAllBanners(1, 1000);
      setBanners(data.data || []);
      setTotalBannersCount(data.totalItems || 0);
    } catch (error) {
      console.error("Failed to fetch banners:", error);
      setBanners([]);
      setTotalBannersCount(0);
    }
  };

  // ===================== FETCH BLOOD COUNT =====================
  const fetchBloodUnits = async () => {
    try {
      const data = await BloodCount();
      setBloodUnits(data.count || 0);
    } catch (error) {
      console.error("Failed to fetch blood units:", error);
      setBloodUnits(0);
    }
  };

  // ===================== FETCH INITIAL STATS =====================
  const fetchInitialStats = async () => {
    try {
      const orgData = await getAllOrganizations(1, 1000);
      setTotalOrganizationsCount(orgData.total || 0);
    } catch {
      setTotalOrganizationsCount(0);
    }

    try {
      const userData = await getAllUsers(1, 1000);
      setTotalUsers(userData.totalUsers || 0);
    } catch {
      setTotalUsers(0);
    }
  };

  // ===================== HANDLERS =====================
  const handleViewUserDetails = (user) => {
    setSelectedUser(user);
    setIsUserModalOpen(true);
  };

  const handleCloseUserModal = () => {
    setIsUserModalOpen(false);
    setSelectedUser(null);
  };

  const handlePageChange = (newPage) => {
    if (activeTab === 'users' && newPage >= 1 && newPage <= totalPages) setCurrentPage(newPage);
    if (activeTab === 'organizations' && newPage >= 1 && newPage <= totalOrgPages) setCurrentOrgPage(newPage);
  };

  const handleSearchChange = (e) => {
    const term = e.target.value;
    setSearchTerm(term);

    if (activeTab === 'users') setCurrentPage(1);
    if (activeTab === 'organizations') setCurrentOrgPage(1);
  };

  // ===================== EFFECTS =====================
  useEffect(() => {
    fetchInitialStats();
    fetchBanners();
    fetchBloodUnits();
  }, []);

  useEffect(() => {
    if (activeTab === 'users') fetchUsers(currentPage, searchTerm);
    if (activeTab === 'organizations') fetchOrganizations(currentOrgPage, searchTerm);
  }, [activeTab, searchTerm]);

  useEffect(() => {
    if (activeTab === 'users') fetchUsers(currentPage, searchTerm);
  }, [currentPage]);

  useEffect(() => {
    if (activeTab === 'organizations') fetchOrganizations(currentOrgPage, searchTerm);
  }, [currentOrgPage]);

  useEffect(() => {
    setStats(prev =>
      prev.map(stat => {
        if (stat.label === "Total Donors")
          return { ...stat, value: totalUsers || "..." };

        if (stat.label === "Total Organizations")
          return { ...stat, value: totalOrganizationsCount || "..." };

        if (stat.label === "Total Banners")
          return { ...stat, value: totalBannersCount || "..." };

        if (stat.label === "Blood Units Collected (LTD)")
          return { ...stat, value: bloodUnits || "..." };

        return stat;
      })
    );
  }, [totalUsers, totalOrganizationsCount, totalBannersCount, bloodUnits]);

  // ===================== RENDER HELPERS =====================
  const renderUserPaginationControls = () => (
    <div className="flex items-center justify-between mt-4 p-4 border-t border-gray-200 bg-white rounded-b-lg">
      <p className="text-sm text-gray-700">
        Showing {(currentPage - 1) * API_LIMIT + 1} to {Math.min(currentPage * API_LIMIT, totalUsers)} of {totalUsers} donors
      </p>
      <div className="flex space-x-2">
        <button onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1 || isLoading}
          className="px-3 py-1 text-sm bg-white border border-gray-300 rounded-lg disabled:opacity-50 hover:bg-gray-50">
          <ChevronLeft className="w-4 h-4 inline-block" /> Previous
        </button>
        <button onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage === totalPages || isLoading}
          className="px-3 py-1 text-sm bg-white border border-gray-300 rounded-lg disabled:opacity-50 hover:bg-gray-50">
          Next <ChevronRight className="w-4 h-4 inline-block" />
        </button>
      </div>
    </div>
  );

  const renderOrgPaginationControls = () => (
    <div className="flex items-center justify-between mt-4 p-4 border-t border-gray-200 bg-white rounded-b-lg">
      <p className="text-sm text-gray-700">
        Showing {(currentOrgPage - 1) * API_LIMIT + 1} to {Math.min(currentOrgPage * API_LIMIT, totalOrganizationsCount)} of {totalOrganizationsCount} organizations
      </p>
      <div className="flex space-x-2">
        <button onClick={() => handlePageChange(currentOrgPage - 1)} disabled={currentOrgPage === 1 || isOrgLoading}
          className="px-3 py-1 text-sm bg-white border border-gray-300 rounded-lg disabled:opacity-50 hover:bg-gray-50">
          <ChevronLeft className="w-4 h-4 inline-block" /> Previous
        </button>
        <button onClick={() => handlePageChange(currentOrgPage + 1)} disabled={currentOrgPage === totalOrgPages || isOrgLoading}
          className="px-3 py-1 text-sm bg-white border border-gray-300 rounded-lg disabled:opacity-50 hover:bg-gray-50">
          Next <ChevronRight className="w-4 h-4 inline-block" />
        </button>
      </div>
    </div>
  );

  const renderCurrentTab = () => {
    const isCurrentLoading = activeTab === 'users' ? isLoading : isOrgLoading;
    const currentData = activeTab === 'users' ? apiUsers : apiOrganizations;
    const currentTotal = activeTab === 'users' ? totalUsers : totalOrganizationsCount;
    const itemLabel = activeTab === 'users' ? 'donors' : 'organizations';

    if (activeTab === "banners") {
      return <BannerTable banners={banners} searchTerm={searchTerm} />;
    }

    if (isCurrentLoading && currentData.length === 0 && currentTotal === 0)
      return (
        <div className="flex justify-center items-center h-48 bg-white border rounded-lg text-gray-500">
          <Loader className="w-6 h-6 animate-spin mr-2" />
          Loading {itemLabel} data...
        </div>
      );

    if (!isCurrentLoading && currentTotal === 0 && searchTerm)
      return (
        <div className="bg-white border rounded-lg p-8 text-center text-gray-500">
          No {itemLabel} match your search term: "{searchTerm}"
        </div>
      );

    switch (activeTab) {
      case "users":
        return (
          <>
            <UserTable
              users={currentData}
              searchTerm={searchTerm}
              onViewDetails={handleViewUserDetails}
              isLoading={isCurrentLoading}
            />
            {currentTotal > API_LIMIT && renderUserPaginationControls()}
          </>
        );

      case "organizations":
        return (
          <>
            <OrganizationTable
              organizations={currentData}
              searchTerm={searchTerm}
              isLoading={isOrgLoading}
            />
            {currentTotal > API_LIMIT && renderOrgPaginationControls()}
          </>
        );

      default:
        return null;
    }
  };

  const getHeaderInfo = () => {
    switch (activeTab) {
      case "users":
        return { title: "Donor Management", subtitle: "Manage donor profiles, history, and availability." };
      case "organizations":
        return { title: "Organization Management", subtitle: "Manage registered blood banks and hospitals." };
      case "banners":
        return { title: "Banner Ad Management", subtitle: "Control promotional banners displayed on the main app." };
      default:
        return { title: "Admin Dashboard", subtitle: "Overview of system management." };
    }
  };

  const headerInfo = getHeaderInfo();

  // ===================== RENDER =====================
  return (
    <div className="flex h-screen bg-gray-50">

      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200">
        <div className="h-full flex flex-col">
          <div className="p-6 border-b border-gray-200">
            <h1 className="text-xl font-bold">Blood Bank</h1>
            <p className="text-sm text-gray-500 mt-1">Admin Portal</p>
          </div>

          <nav className="flex-1 p-4">
            <div className="space-y-1">
              <button
                onClick={() => {
                  setActiveTab("users");
                  setSearchTerm("");
                  setCurrentPage(1);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-colors ${activeTab === "users" ? "bg-red-50 text-red-700" : "text-gray-700 hover:bg-gray-50"
                  }`}
              >
                <Users className="w-5 h-5" /> Donor Management
              </button>

              <button
                onClick={() => {
                  setActiveTab("organizations");
                  setSearchTerm("");
                  setCurrentOrgPage(1);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-colors ${activeTab === "organizations" ? "bg-red-50 text-red-700" : "text-gray-700 hover:bg-gray-50"
                  }`}
              >
                <Building2 className="w-5 h-5" /> Organizations
              </button>

              <button
                onClick={() => {
                  setActiveTab("banners");
                  setSearchTerm("");
                  fetchBanners();
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-colors ${activeTab === "banners" ? "bg-red-50 text-red-700" : "text-gray-700 hover:bg-gray-50"
                  }`}
              >
                <Image className="w-5 h-5" /> Banner Ads
              </button>
            </div>
          </nav>

          <div className="p-4 border-t border-gray-200">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-red-50 hover:text-red-700 rounded-lg transition-colors"
            >
              <LogOut className="w-5 h-5" /> Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b px-8 py-4">
          <h2 className="text-2xl font-semibold text-gray-900">{headerInfo.title}</h2>
          <p className="text-sm text-gray-500">{headerInfo.subtitle}</p>
        </header>

        <div className="flex-1 overflow-y-auto px-8 py-6">

          {/* Stats */}
          <div className="flex space-x-6 mb-8">
            {stats.map((stat, index) => (
              <div key={index} className="flex-1 bg-white rounded-lg border p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">{stat.label}</p>
                    <p className="text-2xl font-semibold text-gray-900">
                      {stat.value === '...' ? (
                        <Loader className="w-6 h-6 animate-spin text-gray-400 inline-block" />
                      ) : (
                        stat.value
                      )}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${stat.color}`}>
                    {stat.change}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Search */}
          {activeTab !== "banners" && (
            <div className="flex items-center gap-4 mb-6">
              <div className="flex-1 relative">
                <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder={`Search ${activeTab === 'users' ? 'donors' : 'organizations'}...`}
                  value={searchTerm}
                  onChange={handleSearchChange}
                  className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent transition-shadow"
                />
              </div>
              <button className="flex items-center gap-2 px-4 py-2 border rounded-lg text-sm hover:bg-gray-50 transition-colors">
                <Filter className="w-4 h-4" /> Filter
              </button>
            </div>
          )}

          {/* Main Table */}
          {renderCurrentTab()}
        </div>
      </main>

      {/* User Details Modal */}
      <UserDetailsModal
        user={selectedUser}
        onClose={handleCloseUserModal}
        isOpen={isUserModalOpen}
      />
    </div>
  );
}