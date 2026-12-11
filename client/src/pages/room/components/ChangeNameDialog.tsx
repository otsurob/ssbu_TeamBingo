import { Button, CloseButton, Dialog, Portal } from '@chakra-ui/react';
import { useState } from 'react';
import { useAppToast } from '../../../hooks/useAppToast';
import { updatePlayerName } from '../../../api/playerAPIs';
import { useNavigate } from 'react-router-dom';
import { RenameButton } from '../../../components/CustomButton';
import NameField from '../../../components/NameField';
import { MAX_NAME_LENGTH } from '../../../constants/constants';

type ChangeNameDialogProps = {
  name: string;
  room: string;
};

const ChangeNameDialog = ({ name, room }: ChangeNameDialogProps) => {
  const [newName, setNewName] = useState<string>('');
  const isNameTooLong = newName.length > MAX_NAME_LENGTH;
  const { showError } = useAppToast();
  const navigate = useNavigate();

  const changeName = async () => {
    if (newName.trim() === '') {
      showError('名前を入力してください');
      return;
    }
    if (isNameTooLong) {
      showError('名前が長すぎます！');
      return;
    }
    if (name && room) {
      await updatePlayerName(room, name, newName);
    }
    navigate(`/preGame?name=${newName}&room=${room}`);
    window.location.reload();
  };

  return (
    <Dialog.Root placement="center" motionPreset="slide-in-bottom" modal={true}>
      <Dialog.Trigger asChild>
        {/* <Button colorPalette="orange">名前を変更</Button> */}
        <RenameButton />
      </Dialog.Trigger>
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content>
            <Dialog.Header>
              <Dialog.Title>プレイヤーネームの変更</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              <NameField
                label="新しい名前を入力してください"
                value={newName}
                onChange={(value) => setNewName(value.replace(/[\r\n]/g, ''))}
                invalid={isNameTooLong}
              />
            </Dialog.Body>
            <Dialog.Footer>
              <Dialog.ActionTrigger asChild>
                <Button variant="outline">Cancel</Button>
              </Dialog.ActionTrigger>
              <Button onClick={changeName}>Enter</Button>
            </Dialog.Footer>
            <Dialog.CloseTrigger asChild>
              <CloseButton size="md" />
            </Dialog.CloseTrigger>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
};

export default ChangeNameDialog;
