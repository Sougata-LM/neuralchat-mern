import axios from 'axios';

const BASE = process.env.REACT_APP_API_URL
  ? `${process.env.REACT_APP_API_URL}/api`
  : '/api';

export const sendMessage = async (sessionId, messages) => {
  const { data } = await axios.post(`${BASE}/chat`, { sessionId, messages });
  return data;
};

export const loadHistory = async (sessionId) => {
  const { data } = await axios.get(`${BASE}/chat/${sessionId}`);
  return data;
};

export const listSessions = async () => {
  const { data } = await axios.get(`${BASE}/chat`);
  return data;
};

export const deleteSession = async (sessionId) => {
  await axios.delete(`${BASE}/chat/${sessionId}`);
};
