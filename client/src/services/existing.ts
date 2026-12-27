import axios from 'axios';
import { API_URL } from '../config/env';
import type { ResponseBingo, ResponseRoom } from '../types/restAPIResponse';

export const isRoomExisting = async (roomName: string) => {
  const roomRes = await axios.get<ResponseRoom>(`${API_URL}/room?room=${roomName}`);
  // room_nameが空文字なら存在しない
  return roomRes.data.room_name !== '';
};

export const isBingoExisting = async (roomName: string) => {
  const bingoReses = await axios.get<ResponseBingo[]>(`${API_URL}/bingos?room=${roomName}`);
  // 各ビンゴのCellがnullなら存在しない
  return bingoReses.data[0].cell_reses && bingoReses.data[1].cell_reses;
};
