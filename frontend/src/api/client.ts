import axios from 'axios';

/**
 * Central Axios instance used by all API modules.
 * The base URL is injected from the environment at build time.
 */
const apiClient = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8080',
  headers: { 'Content-Type': 'application/json' },
  timeout: 10_000,
});

export default apiClient;
