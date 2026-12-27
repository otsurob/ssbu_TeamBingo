import { useCallback, useEffect, useRef, useState } from 'react';
import type { ResponseBingo, ResponsePlayer } from '../../types/restAPIResponse';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Box, Container, Spinner, Stack } from '@chakra-ui/react';
import TeamArea from './components/TeamArea';
import { fetchBingos } from '../../api/bingoAPIs';
import { fetchPlayers } from '../../api/playerAPIs';
import GameStarted from './components/GameStarted';
import SpectatorArea from './components/SpectatorArea';
import type { wsEventType } from '../../types/websocketEvent';
import RoomCard from './components/RoomCard';
import { connectRoomWebSocket } from '../../hooks/websocket';
import { useAppToast } from '../../hooks/useAppToast';
import RoomSettingCard from './components/RoomSettingCard';

const PreGame = () => {
  const [bingos, setBingos] = useState<ResponseBingo[]>([]);
  const [players, setPlayers] = useState<ResponsePlayer[]>([]);

  const { search, state } = useLocation();
  const searchParams = new URLSearchParams(search);
  const room = searchParams.get('room');
  const playerId = searchParams.get('playerId');
  const me = players.find((player) => String(player.id) === playerId);
  const name = me?.name ?? (typeof state?.name === 'string' ? state.name : '');
  const navigate = useNavigate();
  const startedRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const [locked, setLocked] = useState(false);
  const { showToast } = useAppToast();
  const [isRoomSetting, setIsRoomSetting] = useState<boolean>(false);

  useEffect(() => {
    const fetchData = async () => {
      if (!room) return;
      const [bingosRes, playersRes] = await Promise.all([fetchBingos(room), fetchPlayers(room)]);
      setBingos(bingosRes);
      setPlayers(playersRes);
    };
    fetchData();
  }, [room]);

  const handleWsEvent = useCallback(
    (msg: wsEventType) => {
      if (msg.type === 'player_team_updated') {
        const data = msg.data;
        setPlayers((prev) =>
          prev.map((p) =>
            p.id === data.id
              ? {
                  ...p,
                  name: data.name,
                  team: data.new_team,
                }
              : p,
          ),
        );
      } else if (msg.type === 'teams_shuffled') {
        const data = msg.data;
        setPlayers((prev) =>
          prev.map((p) => {
            const found = data.players.find((upd) => upd.id === p.id);
            return found ? { ...p, team: found.new_team } : p;
          }),
        );
      } else if (msg.type === 'game_started') {
        if (startedRef.current) return; // 二重発火ガード
        startedRef.current = true;
        setLocked(true);
        showToast({
          title: 'ゲームが開始されました！',
          description: '3秒後にゲーム画面へ移動します',
          type: 'success',
          duration: 3000,
        });
        timerRef.current = window.setTimeout(() => {
          navigate({ pathname: '/game', search }, { replace: true, state });
        }, 3000);
      } else if (msg.type === 'player_joined') {
        const data = msg.data;
        setPlayers((prev) => [...prev, data]);
      } else if (msg.type === 'player_left') {
        const data = msg.data;
        setPlayers((prev) => prev.filter((p) => p.id !== data.id));
      }
    },
    [navigate, search, showToast, state],
  );

  useEffect(() => {
    if (!room) return;
    const cleanup = connectRoomWebSocket(room, {
      onEvent: handleWsEvent,
      onError: () => {
        console.error('ws connection error');
      },
    });
    return cleanup;
  }, [handleWsEvent, room]);

  // console.log("bingos!", bingos);

  if (!room || (!playerId && !name)) {
    return <Navigate to="/" replace />;
  }

  if (bingos.length === 0) {
    return <Spinner size="lg" />;
  }

  if (bingos[0].cell_reses && bingos[1].cell_reses) {
    return <GameStarted room={room} me={me} />;
  }

  return (
    <>
      {locked && (
        <Box
          position="fixed"
          inset={0}
          bg="blackAlpha.600"
          zIndex="skipNav" // 1600: modal/popover等より上、toast(1700)より下 :contentReference[oaicite:2]{index=2}
          pointerEvents="auto" // 操作を吸い込む
        />
      )}
      <Container pt={20} centerContent w="350px">
        <Stack gap={5} display="flex" flexDir="column" alignItems="center">
          {isRoomSetting ? (
            <RoomSettingCard
              name={name}
              me={me}
              room={room}
              players={players}
              //ここで前の値と切り替える処理の関数を渡している。ただのset関数を渡しているわけではない
              onToggleRoomSetting={() => setIsRoomSetting((prev) => !prev)}
            />
          ) : (
            <RoomCard
              room={room}
              players={players}
              onToggleRoomSetting={() => setIsRoomSetting((prev) => !prev)}
            />
          )}
          <TeamArea teamNum={0} players={players.filter((p) => p.team === 0)} me={me} />
          <TeamArea teamNum={1} players={players.filter((p) => p.team === 1)} me={me} />
          <SpectatorArea players={players.filter((p) => p.team === 2)} me={me} />
        </Stack>
      </Container>
    </>
  );
};
export default PreGame;
