import React, { useState, useEffect } from "react";
import { X, CalendarDays, Upload, AlertCircle } from "lucide-react";

export default function BannerModal({ banner, isOpen, onClose, onSave }) {
  const [formData, setFormData] = useState({
    AdTitle: "",
    startDate: "",
    endDate: "",
    isActive: true,
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState(null);
  const [error, setError] = useState("");

  const isEditMode = !!banner;

  useEffect(() => {
    if (banner) {
      setFormData({
        AdTitle: banner.AdTitle || "",
        startDate: banner.startDate?.split("T")[0] || "",
        endDate: banner.endDate?.split("T")[0] || "",
        isActive: typeof banner.isActive === "boolean" ? banner.isActive : true,
      });

      const rawUrl = (banner.AdImageUrl || banner.imageUrl || banner.AdImage || "")
        .toString()
        .trim();
      const previewUrl = rawUrl ? encodeURI(rawUrl) : null;
      setImagePreviewUrl(previewUrl);
      setImageFile(null);
    } else {
      setFormData({
        AdTitle: "",
        startDate: "",
        endDate: "",
        isActive: true,
      });
      setImagePreviewUrl(null);
      setImageFile(null);
    }
    setError("");
  }, [banner, isOpen]);

  useEffect(() => {
    return () => {
      if (imagePreviewUrl?.startsWith?.("blob:")) {
        try { URL.revokeObjectURL(imagePreviewUrl); } catch { }
      }
    };
  }, [imagePreviewUrl]);

  if (!isOpen) return null;

  const handleTextChange = (e) => {
    const { name, value, type, checked } = e.target;
    setError("");
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    setError("");

    if (imagePreviewUrl?.startsWith?.("blob:")) {
      try { URL.revokeObjectURL(imagePreviewUrl); } catch { }
    }

    if (file) {
      const allowedTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
      if (!allowedTypes.includes(file.type)) {
        setError("Please upload a valid image file (JPEG, PNG, GIF, or WebP)");
        setImageFile(null);
        setImagePreviewUrl(isEditMode ? (banner?.AdImageUrl || banner?.imageUrl) : null);
        return;
      }
      if (file.size > 50 * 1024 * 1024) {
        setError("File size must be less than 50MB");
        setImageFile(null);
        setImagePreviewUrl(isEditMode ? (banner?.AdImageUrl || banner?.imageUrl) : null);
        return;
      }
      setImageFile(file);
      setImagePreviewUrl(URL.createObjectURL(file));
    } else {
      setImageFile(null);
      setImagePreviewUrl(isEditMode ? (banner?.AdImageUrl || banner?.imageUrl) : null);
    }
  };

  const handleImgError = () => {
    console.error("Image failed to load:", imagePreviewUrl);
    setError("Failed to load image preview (check URL or CORS).");
    setImagePreviewUrl(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (!formData.AdTitle?.trim()) {
      setError("Banner title is required");
      return;
    }
    if (!isEditMode && !imageFile) {
      setError("Please select a banner image for new banners");
      return;
    }
    if (!formData.startDate) {
      setError("Start date is required");
      return;
    }
    if (!formData.endDate) {
      setError("End date is required");
      return;
    }

    const start = new Date(formData.startDate);
    const end = new Date(formData.endDate);

    if (start < today) {
      setError("Banners can only be scheduled from today onwards.");
      return;
    }

    if (start > end) {
      setError("End date must be after start date");
      return;
    }

    const payload = {
      id: banner?.id,
      ...formData,
      imageFile,
    };

    onSave(isEditMode ? { ...banner, ...payload } : payload);
    onClose();
  };

  // Calculate today's date for the 'min' attribute
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const minDateString = `${yyyy}-${mm}-${dd}`;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div
        className="bg-white rounded-lg shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <form onSubmit={handleSubmit}>
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <h2 className="text-xl font-semibold">{isEditMode ? "Edit Banner" : "Create Banner"}</h2>
            <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <X className="w-5 h-5" />
            </button>
          </div>

          {error && (
            <div className="mx-6 mt-4 p-3 bg-red-50 border border-red-200 rounded-lg flex gap-2">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          <div className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Banner Title <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                name="AdTitle"
                value={formData.AdTitle}
                onChange={handleTextChange}
                placeholder="Enter banner title"
                className="w-full border border-gray-300 rounded-md p-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Banner Image {!isEditMode && <span className="text-red-600">*</span>}
              </label>
              <div className="flex items-center gap-2">
                <Upload className="w-5 h-5 text-gray-400" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="block w-full text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-red-50 file:text-red-700 hover:file:bg-red-100 cursor-pointer"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">Supported formats: JPEG, PNG, GIF, WebP (Max 50MB)</p>
            </div>

            {imagePreviewUrl ? (
              <div className="border border-dashed border-gray-300 p-4 rounded-lg bg-gray-50">
                <p className="text-sm font-medium mb-2">Image Preview:</p>
                <img
                  src={imagePreviewUrl}
                  alt="preview"
                  onError={handleImgError}
                  className="w-full h-auto object-contain max-h-40 rounded"
                />
                <p className="text-xs text-gray-500 mt-2 truncate">{imageFile ? `Local: ${imageFile.name}` : "Existing Image"}</p>
              </div>
            ) : (
              <div className="text-xs text-gray-500">No image selected</div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  <CalendarDays className="inline w-4 h-4 mr-1" />
                  Start Date <span className="text-red-600">*</span>
                </label>
                <input
                  type="date"
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleTextChange}
                  min={minDateString}
                  className="w-full border border-gray-300 rounded-md p-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  <CalendarDays className="inline w-4 h-4 mr-1" />
                  End Date <span className="text-red-600">*</span>
                </label>
                <input
                  type="date"
                  name="endDate"
                  value={formData.endDate}
                  onChange={handleTextChange}
                  min={formData.startDate || minDateString}
                  className="w-full border border-gray-300 rounded-md p-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>
            </div>

            <div className="flex items-center pt-4 border-t border-gray-200">
              <input
                type="checkbox"
                id="isActive"
                name="isActive"
                checked={formData.isActive}
                onChange={handleTextChange}
                className="w-4 h-4 text-red-600 rounded focus:ring-2 focus:ring-red-500 cursor-pointer"
              />
              <label htmlFor="isActive" className="ml-2 text-sm cursor-pointer">Banner is Active</label>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 p-6 border-t bg-gray-50">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors">{isEditMode ? "Update Banner" : "Create Banner"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
