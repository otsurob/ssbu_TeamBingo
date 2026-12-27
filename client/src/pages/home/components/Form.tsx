import { Button, Card, CardBody, Center, Container } from '@chakra-ui/react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import NameField from '../../../components/NameField';
import { MAX_NAME_LENGTH } from '../../../constants/constants';
import { useAppToast } from '../../../hooks/useAppToast';

const Form = () => {
  const [name, setName] = useState<string>('');
  const navigate = useNavigate();
  const { showError } = useAppToast();
  const resister = async () => {
    if (name.trim() === '') {
      showError('名前を入力してください');
      return;
    }
    if (name.length > MAX_NAME_LENGTH) {
      showError('名前が長すぎます！');
      return;
    }
    navigate('/lobby', { state: { name } });
  };
  return (
    <Container pt={20} centerContent minH="100vh">
      <Card.Root>
        <CardBody>
          <NameField label="名前" value={name} onChange={setName} />
          <Center mt={8}>
            <Button marginRight={70} colorScheme="teal" size="lg" onClick={resister}>
              参加
            </Button>
          </Center>
        </CardBody>
      </Card.Root>
    </Container>
  );
};
export default Form;
