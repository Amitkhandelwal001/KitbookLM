import axios from 'axios';

// Sends the session cookie with every request to the backend
export const api = axios.create({ withCredentials: true });
