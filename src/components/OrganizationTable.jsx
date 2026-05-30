import React, { useState, useEffect } from "react";
import { X, ChevronLeft, ChevronRight } from "lucide-react"; // Imported icons for pagination
import { getAllOrganizations } from "../services/organizationAPI";

// -------------------------------------------------------
// MODAL
// -------------------------------------------------------
const OrganizationModal = ({ org, isOpen, onClose }) => {
    if (!isOpen || !org) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center p-6 border-b">
                    <h2 className="text-2xl font-bold">Manage Organization</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
                        <X size={24} />
                    </button>
                </div>

                <div className="p-6 space-y-4">
                    {/* Organization Details */}
                    <div>
                        <h3 className="text-lg font-semibold mb-2">Organization Details</h3>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <p><strong>Name:</strong> {org.orgName}</p>
                            <p><strong>License No:</strong> {org.licenseNo}</p>
                            <p><strong>Type:</strong> {org.organizationType}</p>
                        </div>
                    </div>

                    {/* Contact */}
                    <div className="border-t pt-4">
                        <h3 className="text-lg font-semibold mb-2">Contact</h3>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <p><strong>Person:</strong> {org.contactPerson}</p>
                            <p><strong>Email:</strong> {org.email}</p>
                            <p><strong>Phone:</strong> {org.phone}</p>
                        </div>
                    </div>

                    {/* Location */}
                    <div className="border-t pt-4">
                        <h3 className="text-lg font-semibold mb-2">Location</h3>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <p><strong>Address:</strong> {org.address}</p>
                            <p><strong>City:</strong> {org.city}</p>
                            <p><strong>State:</strong> {org.state}</p>
                            <p><strong>Pincode:</strong> {org.pincode}</p>
                        </div>
                    </div>
                </div>

                <div className="flex justify-end gap-3 p-6 border-t">
                    <button onClick={onClose} className="px-4 py-2 border rounded-md">
                        Close
                    </button>
                    <button className="px-4 py-2 bg-blue-600 text-white rounded-md">
                        Edit Organization
                    </button>
                </div>
            </div>
        </div>
    );
};

// -------------------------------------------------------
// TABLE ROW COMPONENT
// -------------------------------------------------------
const OrganizationTableRow = ({ org, onManage }) => (
    <tr className="hover:bg-gray-50">
        <td className="px-6 py-4">
            <div className="font-medium">{org.orgName}</div>
            <div className="text-xs text-gray-500">License: {org.licenseNo}</div>
        </td>

        <td className="px-6 py-4">
            <span className="px-3 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                {org.organizationType}
            </span>
        </td>

        <td className="px-6 py-4 text-sm">
            <div>{org.contactPerson}</div>
            <div className="text-gray-500">Email: {org.email}</div>
            <div className="text-gray-500">Phone: {org.phone}</div>
        </td>

        <td className="px-6 py-4 text-sm">
            <div>{org.address}, {org.city}</div>
            <div className="text-xs text-gray-500">{org.state} - {org.pincode}</div>
        </td>


        <td className="px-6 py-4">
            <button
                onClick={() => onManage(org)}
                className="text-red-600 hover:text-red-900"
            >
                Manage
            </button>
        </td>
    </tr>
);

// -------------------------------------------------------
// PAGINATION CONTROLS COMPONENT (New)
// -------------------------------------------------------
const PaginationControls = ({ page, pages, onPageChange }) => {
    if (pages <= 1) return null;

    const prevDisabled = page === 1;
    const nextDisabled = page === pages;

    return (
        <div className="flex justify-between items-center p-4 border-t bg-gray-50">
            <p className="text-sm text-gray-700">
                Page {page} of {pages}
            </p>
            <div className="flex space-x-2">
                <button
                    onClick={() => onPageChange(page - 1)}
                    disabled={prevDisabled}
                    className={`p-2 border rounded-md ${prevDisabled ? 'text-gray-400 bg-gray-200 cursor-not-allowed' : 'text-gray-700 hover:bg-gray-200'}`}
                >
                    <ChevronLeft size={16} />
                </button>
                <button
                    onClick={() => onPageChange(page + 1)}
                    disabled={nextDisabled}
                    className={`p-2 border rounded-md ${nextDisabled ? 'text-gray-400 bg-gray-200 cursor-not-allowed' : 'text-gray-700 hover:bg-gray-200'}`}
                >
                    <ChevronRight size={16} />
                </button>
            </div>
        </div>
    );
};

// -------------------------------------------------------
// MAIN TABLE COMPONENT
// -------------------------------------------------------
export default function OrganizationTable({ searchTerm }) {
    const [organizations, setOrganizations] = useState([]);
    const [selectedOrg, setSelectedOrg] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Pagination State
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const limit = 10; // Fixed limit for organizations per page
    const [loading, setLoading] = useState(false);


    // -------------------------
    // FETCH ORGANIZATION LIST
    // -------------------------
    useEffect(() => {
        const loadOrgs = async () => {
            setLoading(true);
            try {
                // Pass the current page and limit to the API call
                const response = await getAllOrganizations(currentPage, limit);

                // Update state with paginated data
                setOrganizations(response.data || []);
                setTotalPages(response.pages || 1); // Get total pages from backend response
            } catch (err) {
                // Log and handle unauthorized/error responses
                console.error("Failed to load organizations", err);
            } finally {
                setLoading(false);
            }
        };

        loadOrgs();
        // Rerun effect whenever the currentPage state changes
    }, [currentPage]);

    // -------------------------
    // FILTER SEARCH RESULTS (Only filters current page)
    // -------------------------
    const filteredOrgs = organizations.filter(org =>
        org.orgName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        org.licenseNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        org.city.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleManage = (org) => {
        setSelectedOrg(org);
        setIsModalOpen(true);
    };

    const handlePageChange = (newPage) => {
        // Only change page if the new page is within valid bounds
        if (newPage >= 1 && newPage <= totalPages) {
            setCurrentPage(newPage);
        }
    };

    return (
        <>
            <div className="bg-white border rounded-lg overflow-hidden">
                <table className="w-full">
                    <thead>
                        <tr className="bg-gray-50 border-b">
                            <th className="px-6 py-3 text-left text-xs font-medium">Organization</th>
                            <th className="px-6 py-3 text-left text-xs font-medium">Type</th>
                            <th className="px-6 py-3 text-left text-xs font-medium">Contact</th>
                            <th className="px-6 py-3 text-left text-xs font-medium">Location</th>
                            <th className="px-6 py-3 text-left text-xs font-medium">Actions</th>
                        </tr>
                    </thead>

                    <tbody className="divide-y">
                        {loading ? (
                            <tr>
                                <td colSpan="6" className="text-center py-6 text-gray-500">
                                    Loading organizations...
                                </td>
                            </tr>
                        ) : filteredOrgs.length > 0 ? (
                            filteredOrgs.map((org) => (
                                <OrganizationTableRow key={org._id} org={org} onManage={handleManage} />
                            ))
                        ) : (
                            <tr>
                                <td colSpan="6" className="text-center py-6 text-gray-500">
                                    No organizations found on this page.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>

                {/* PAGINATION CONTROLS */}
                <PaginationControls
                    page={currentPage}
                    pages={totalPages}
                    onPageChange={handlePageChange}
                />
            </div>

            <OrganizationModal
                org={selectedOrg}
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
            />
        </>
    );
}