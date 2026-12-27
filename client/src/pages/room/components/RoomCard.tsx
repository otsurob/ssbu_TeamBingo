import { Button, Card, CardBody, CardHeader, Text } from '@chakra-ui/react';
import { useLocation, useNavigate } from 'react-router-dom';
import { isBingoExisting, isRoomExisting } from '../../../services/existing';
import { createBingo } from '../../../api/bingoAPIs';
import { dividePlayers } from '../../../api/playerAPIs';
import { useAppToast } from '../../../hooks/useAppToast';
import { SettingButton } from '../../../components/CustomButton';
import CharacterSettingDialog from './CharacterSettingDialog';
import PlayerSeparationSettingDialog from './PlayerSeparationSettingDialog';
import type { ResponsePlayer } from '../../../types/restAPIResponse';

type RoomCardProps = {
  room: string;
  players: ResponsePlayer[];
  onToggleRoomSetting: () => void;
};

const RoomCard = ({ room, players, onToggleRoomSetting }: RoomCardProps) => {
  const { search, state } = useLocation();
  const navigate = useNavigate();
  // const [newName, setNewName] = useState<string>('');
  const { showError } = useAppToast();

  const startGame = async () => {
    if (!room) return;
    if (!(await isRoomExisting(room))) {
      showError('部屋が存在しません');
      return;
    }
    if (await isBingoExisting(room)) {
      showError('ゲームは開始されています！画面をリロードしてください！');
      return;
    }
    await createBingo(room);
    navigate({ pathname: '/game', search }, { state });
  };

  const randomTeam = async () => {
    if (!window.confirm('チームをランダムに振り分けます')) return;
    if (!room) return;
    await dividePlayers(room);
  };

  return (
    <Card.Root w="350px">
      <CardHeader display="flex" flexDir="row" justifyContent="space-between" gap={2}>
        <Text textStyle="xl" fontWeight="bold">
          ゲーム開始前です！
        </Text>
        <SettingButton onClick={onToggleRoomSetting} />
        {/* <RoomSettings players={players} /> */}
      </CardHeader>
      <CardBody gap="5">
        <CharacterSettingDialog room={room} />
        <PlayerSeparationSettingDialog room={room} players={players} />
        <Button onClick={startGame}>ゲーム開始</Button>
        <Button onClick={randomTeam}>ランダムチーム振り分け</Button>
      </CardBody>
    </Card.Root>
  );
};

export default RoomCard;
