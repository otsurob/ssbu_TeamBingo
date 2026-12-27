import axios from 'axios';
import { API_URL } from '../config/env';
import type { ResponsePlayer } from '../types/restAPIResponse';

export const fetchPlayers = async (room: string) => {
  const res = await axios.get<ResponsePlayer[]>(`${API_URL}/players?room=${room}`);
  return res.data;
};

export const fetchPlayer = async (room: string, playerId: number) => {
  const res = await axios.get<ResponsePlayer>(`${API_URL}/player`, { params: { room, playerId } });
  return res.data;
};

export const joinPlayer = async (room: string, name: string, team: number) => {
  const res = await axios.post<ResponsePlayer>(
    `${API_URL}/joinPlayer`,
    { name, team, room_name: room },
    { params: { room } },
  );
  return res.data;
};

export const updatePlayerTeam = async (room: string, playerId: number, team: number) => {
  const res = await axios.put(
    `${API_URL}/updatePlayerTeam`,
    { team },
    { params: { room, playerId } },
  );
  return res.data;
};

export const updatePlayerName = async (room: string, playerId: number, newName: string) => {
  const res = await axios.put(
    `${API_URL}/updatePlayerTeam`,
    { name: newName },
    { params: { room, playerId } },
  );
  return res.data;
};

export const dividePlayers = async (room: string) => {
  const res = await axios.put(`${API_URL}/dividePlayers?room=${room}`);
  return res.data as ResponsePlayer[] | unknown;
};

export const leavePlayer = async (room: string, playerId: number) => {
  const res = await axios.delete(`${API_URL}/deleteOnePlayer`, { params: { room, playerId } });
  return res.data;
};
