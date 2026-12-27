import { Button, CloseButton, Dialog, Input, Portal } from '@chakra-ui/react';
import { isAxiosError } from 'axios';
import { useState } from 'react';
import type { ResponseRoom } from '../../../types/restAPIResponse';
import { isRoomExisting } from '../../../services/existing';
import { checkRoomPassword } from '../../../api/roomAPIs';
import { joinPlayer } from '../../../api/playerAPIs';
import { createSearchParams, useNavigate } from 'react-router-dom';
import { testRoomWebSocketConnection } from '../../../hooks/websocket';
import { useAppToast } from '../../../hooks/useAppToast';

type EnterRoomDialogProps = {
  name: string;
  room: ResponseRoom;
};

const EnterRoomDialog = ({ name, room }: EnterRoomDialogProps) => {
  const [enterRoomName, setEnterRoomName] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const navigate = useNavigate();
  const { showError } = useAppToast();
  const enterRoom = async () => {
    if (!(await isRoomExisting(enterRoomName))) {
      showError('部屋が存在しません');
      return;
    }
    const isValidPasswordRes = await checkRoomPassword(enterRoomName, password);
    console.log(isValidPasswordRes, password, enterRoomName);
    if (isValidPasswordRes) {
      try {
        await testRoomWebSocketConnection(enterRoomName);
      } catch (e) {
        showError('WebSocket 接続に失敗しました');
        console.log(e);
        return;
      }
      try {
        const player = await joinPlayer(enterRoomName, name, 2);
        navigate({
          pathname: '/preGame',
          search: createSearchParams({
            room: enterRoomName,
            playerId: String(player.id),
          }).toString(),
        });
      } catch (error) {
        if (isAxiosError(error) && error.response?.status === 409) {
          showError('同じ名前のプレイヤーが部屋に存在します！');
        } else {
          showError('入室に失敗しました');
        }
      }
    } else {
      showError('パスワードが間違っています');
    }
  };
  return (
    <>
      <Dialog.Root placement="center" motionPreset="slide-in-bottom" modal={true}>
        <Dialog.Trigger asChild>
          <Button onClick={() => setEnterRoomName(room.room_name)}>入室</Button>
        </Dialog.Trigger>
        <Portal>
          <Dialog.Backdrop />
          <Dialog.Positioner>
            <Dialog.Content>
              <Dialog.Header>
                <Dialog.Title>パスワード入力</Dialog.Title>
              </Dialog.Header>
              <Dialog.Body>
                <Input type="text" value={password} onChange={(e) => setPassword(e.target.value)} />
              </Dialog.Body>
              <Dialog.Footer>
                <Dialog.ActionTrigger asChild>
                  <Button variant="outline">Cancel</Button>
                </Dialog.ActionTrigger>
                <Button onClick={enterRoom}>Enter</Button>
              </Dialog.Footer>
              <Dialog.CloseTrigger asChild>
                <CloseButton size="md" />
              </Dialog.CloseTrigger>
            </Dialog.Content>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>
    </>
  );
};

export default EnterRoomDialog;
