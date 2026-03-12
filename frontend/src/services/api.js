import axios from 'axios';

const API_URL = 'http://localhost:8000';

export const analyzePost = async (postUrl) => {
  try {
    const response = await axios.post(`${API_URL}/analyze-instagram`, {
      url: postUrl
    });
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data.detail || 'Server error occurred');
    }
    throw new Error('Network error. Is the backend running?');
  }
};

export const analyzeMessage = async (formData) => {
  try {
    const response = await axios.post(`${API_URL}/analyze_message`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data.detail || 'Server error occurred');
    }
    throw new Error('Network error. Is the backend running?');
  }
};
