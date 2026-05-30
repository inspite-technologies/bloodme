import { BANNER_INSTANCE } from "./axiosInstance";

export const createBanner = async (bannerData) => {
  try {
    const form = new FormData();
    form.append("AdTitle", bannerData.AdTitle);
    form.append("startDate", bannerData.startDate);
    form.append("endDate", bannerData.endDate);
    form.append("isActive", bannerData.isActive);

    if (bannerData.imageFile) {
      form.append("AdImageUrl", bannerData.imageFile);
    } else {
      throw new Error("Image file is required");
    }

    const response = await BANNER_INSTANCE.post("/", form, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    if (!response.data) {
      throw new Error("No data returned from server");
    }

    return response.data.data || response.data;
  } catch (error) {
    console.error("Create banner error:", error);
    throw error.response?.data || error.message || "Failed to create banner";
  }
};

export const deleteBanner = async (id) => {
  try {
    const response = await BANNER_INSTANCE.delete(`/${id}`);
    return response.data;
  } catch (error) {
    console.error("Delete banner error:", error);
    throw error.response?.data || error.message || "Failed to delete banner";
  }
};

export const getAllBanners = async (page = 1, limit = 10) => {
  try {
    // `all=true` tells the backend to return every banner (active + inactive + expired)
    // so the admin panel can manage all of them, including expired ones like ID 69ae4d8974133b7ee0fa5704
    const response = await BANNER_INSTANCE.get(`/?page=${page}&limit=${limit}&all=true`);
    console.log("data are ..", response.data);

    return response.data;
  } catch (error) {
    console.error("Error during fetching banners:", error);
    throw error;
  }
};

export const updateBanner = async (id, data) => {
  try {
    const isForm = data instanceof FormData;

    const response = await BANNER_INSTANCE.put(`/${id}`, data, {
      headers: isForm
        ? { "Content-Type": "multipart/form-data" }
        : undefined,
    });

    return response.data;
  } catch (error) {
    console.error("Error updating banner:", error);
    throw error;
  }
};

export const getEachBanner = async (id) => {
  try {
    const response = await BANNER_INSTANCE.get(`/${id}`)
    return response.data
  }
  catch (err) {
    console.error("Error during fetching Each banners:", err);
    throw err;
  }
}

