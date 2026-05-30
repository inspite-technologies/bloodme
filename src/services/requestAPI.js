import { REQUEST_INSTANCE } from "./axiosInstance";

export const BloodCount = async () =>{
    try{
        const response = await REQUEST_INSTANCE.get('/count')
        return response.data
    } catch (error) {
    throw error.response?.data || error.message;
  }
}