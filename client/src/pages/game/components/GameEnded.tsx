import { Button } from '@chakra-ui/react';
import { useLocation, useNavigate } from 'react-router-dom';

const GameEnded = () => {
  const navigate = useNavigate();
  const { search, state } = useLocation();
  return (
    <>
      ゲームは終了されています！
      <Button onClick={() => navigate({ pathname: '/preGame', search }, { state })}>
        準備画面に戻る
      </Button>
    </>
  );
};

export default GameEnded;
