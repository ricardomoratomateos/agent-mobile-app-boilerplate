import * as SecureStore from 'expo-secure-store';
import axios from 'axios';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

const KEYS = {
  accessToken: 'access_token',
  refreshToken: 'refresh_token'
};

export async function getAccessToken() {
  return SecureStore.getItemAsync(KEYS.accessToken);
}

export async function getRefreshToken() {
  return SecureStore.getItemAsync(KEYS.refreshToken);
}

export async function storeTokens(accessToken, refreshToken) {
  await Promise.all([
    SecureStore.setItemAsync(KEYS.accessToken, accessToken),
    SecureStore.setItemAsync(KEYS.refreshToken, refreshToken)
  ]);
}

export async function clearTokens() {
  await Promise.all([
    SecureStore.deleteItemAsync(KEYS.accessToken),
    SecureStore.deleteItemAsync(KEYS.refreshToken)
  ]);
}

export async function register(email, password) {
  const res = await axios.post(`${BASE_URL}/auth/register`, { email, password });
  await storeTokens(res.data.accessToken, res.data.refreshToken);
  return res.data;
}

export async function login(email, password) {
  const res = await axios.post(`${BASE_URL}/auth/login`, { email, password });
  await storeTokens(res.data.accessToken, res.data.refreshToken);
  return res.data;
}

export async function refreshTokens() {
  const refreshToken = await getRefreshToken();
  if (!refreshToken) throw new Error('No refresh token');

  const res = await axios.post(`${BASE_URL}/auth/refresh`, { refreshToken });
  await storeTokens(res.data.accessToken, res.data.refreshToken);
  return res.data;
}

export async function logout() {
  const refreshToken = await getRefreshToken();
  try {
    await axios.post(`${BASE_URL}/auth/logout`, { refreshToken });
  } finally {
    await clearTokens();
  }
}

export async function isAuthenticated() {
  const token = await getAccessToken();
  return !!token;
}
