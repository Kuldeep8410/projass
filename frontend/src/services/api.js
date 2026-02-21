import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

export const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Expert API
export const getExperts = (params) => api.get('/experts', { params });
export const getExpertById = (id) => api.get(`/experts/${id}`);

// Booking API
export const createBooking = (data) => api.post('/bookings', data);
export const getBookingsByEmail = (email) => api.get(`/bookings`, { params: { email } });
export const updateBookingStatus = (id, status) => api.patch(`/bookings/${id}/status`, { status });
