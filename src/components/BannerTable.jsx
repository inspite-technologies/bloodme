import React, { useState, useEffect } from 'react';
import BannerModal from './BannerModal';
import { Edit, Trash2, Plus, AlertCircle } from 'lucide-react';
import {
  createBanner,
  deleteBanner,
  getAllBanners,
  updateBanner,
} from '../services/bannerAPI';

// Helper function to format dates as dd/mm/yyyy
const formatDate = (dateStr) => {
  const date = new Date(dateStr);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are 0-indexed
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
};

const BannerTableRow = ({ banner, onEdit, onDelete }) => {
  const isExpired = new Date(banner.endDate) < new Date();

  const statusClasses = banner.isActive && !isExpired
    ? "bg-green-100 text-green-800"
    : isExpired
      ? "bg-gray-100 text-gray-800"
      : "bg-yellow-100 text-yellow-800";

  const statusText = isExpired ? "Expired" : banner.isActive ? "Active" : "Inactive";

  return (
    <tr className="hover:bg-gray-50 transition-colors">
      <td className="px-6 py-4">
        <div className="text-sm font-medium text-gray-900">{banner.AdTitle}</div>
      </td>

      <td className="px-6 py-4 text-sm text-gray-900">
        {formatDate(banner.startDate)} - {formatDate(banner.endDate)}
      </td>

      <td className="px-6 py-4">
        <span className={`px-3 py-1 text-xs font-semibold rounded-full ${statusClasses}`}>
          {statusText}
        </span>
      </td>

      <td className="px-6 py-4">
        <div className="flex gap-3">
          <button onClick={() => onEdit(banner)} className="text-blue-600 hover:text-blue-900 flex items-center">
            <Edit className="w-4 h-4 mr-1" /> Edit
          </button>

          <button onClick={() => onDelete(banner._id)} className="text-red-600 hover:text-red-900 flex items-center">
            <Trash2 className="w-4 h-4 mr-1" /> Delete
          </button>
        </div>
      </td>
    </tr>
  );
};

export default function BannerTable() {
  const [banners, setBanners] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedBanner, setSelectedBanner] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchBanners = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await getAllBanners();
      setBanners(res.data || []);
    } catch (err) {
      setError(err.message || "Failed to load banners");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBanners();
  }, []);

  // ───────────────────────────────────────────────
  // 🟢 CREATE + UPDATE HANDLER
  // ───────────────────────────────────────────────
  const handleSave = async (modalData) => {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      // ---------------------------
      // UPDATE FLOW
      // ---------------------------
      if (modalData._id) {
        const form = new FormData();
        form.append("AdTitle", modalData.AdTitle);
        form.append("startDate", modalData.startDate);
        form.append("endDate", modalData.endDate);
        form.append("isActive", modalData.isActive);

        if (modalData.imageFile) {
          form.append("AdImageUrl", modalData.imageFile);
        }

        const updated = await updateBanner(modalData._id, form);

        setBanners(prev =>
          prev.map((b) => (b._id === modalData._id ? updated.data : b))
        );

        setSuccess("Banner updated successfully!");
        handleCloseModal();
        return;
      }

      // ---------------------------
      // CREATE FLOW
      // ---------------------------
      const payload = {
        AdTitle: modalData.AdTitle,
        startDate: modalData.startDate,
        endDate: modalData.endDate,
        isActive: modalData.isActive,
        imageFile: modalData.imageFile
      };

      const newBanner = await createBanner(payload);

      setBanners(prev => [newBanner, ...prev]);
      setSuccess("Banner created successfully!");
      handleCloseModal();

    } catch (err) {
      setError(err.message || "Failed to save banner");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (banner) => {
    setSelectedBanner(banner);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedBanner(null);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this banner?")) return;

    try {
      await deleteBanner(id);
      setBanners(prev => prev.filter(b => b._id !== id));
      setSuccess("Banner deleted successfully!");
    } catch (err) {
      setError(err.message || "Failed to delete banner");
    }
  };

  return (
    <>
      {success && (
        <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-sm text-green-700">{success}</p>
        </div>
      )}

      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex gap-2">
          <AlertCircle className="w-5 h-5 text-red-600" />
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        {loading && banners.length === 0 ? (
          <div className="flex justify-center items-center h-48 text-gray-500">
            Loading banners...
          </div>
        ) : (
          <table className="min-w-full divide-y divide-gray-200">
            <thead>
              <tr className="bg-gray-50 border-b">
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500">Title / ID</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500">Duration</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500">Status</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-200">
              {banners.length === 0 ? (
                <tr>
                  <td colSpan="4" className="text-center p-6 text-gray-500">No banners found.</td>
                </tr>
              ) : (
                banners.map(banner => (
                  <BannerTableRow
                    key={banner._id}
                    banner={banner}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                  />
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      <div className="mt-4 flex justify-end">
        <button
          onClick={() => { setSelectedBanner(null); setIsModalOpen(true); }}
          className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg"
        >
          <Plus className="w-4 h-4" /> Add Banner
        </button>
      </div>

      {isModalOpen && (
        <BannerModal
          banner={selectedBanner}
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          onSave={handleSave}
        />
      )}
    </>
  );
}
