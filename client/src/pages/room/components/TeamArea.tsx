import { Card, Separator, Stack } from '@chakra-ui/react';
import NameBar from '../../../components/NameBar';
import type { ResponsePlayer } from '../../../types/restAPIResponse';
import { updatePlayerTeam } from '../../../api/playerAPIs';

type TeamAreaProps = {
  teamNum: number;
  players: ResponsePlayer[];
  me: ResponsePlayer | undefined;
};

const TeamArea = ({ teamNum, players, me }: TeamAreaProps) => {
  const team = teamNum === 0 ? 'A' : 'B';
  const color = teamNum === 0 ? 'red' : 'blue';
  const teamColor = color + '.500';
  const playerColor = color + '.200';

  const changeTeam = async () => {
    if (!me) return; //観戦者がチーム変更できないように
    if (me.team === teamNum) return;
    if (!window.confirm('チームを変更しますか？')) return;
    //呼ぶのにmeの値使っていいのかね
    await updatePlayerTeam(me.room_name, me.id, teamNum);
  };

  return (
    <Card.Root w={350} onClick={changeTeam}>
      <Card.Header
        display="flex"
        flexDir="row"
        justifyContent="space-between"
        gap={2}
        textStyle="2xl"
        backgroundColor={teamColor}
      >
        Team {team}
      </Card.Header>
      <Separator />
      <Card.Body backgroundColor={playerColor} gap={3}>
        <Stack>
          {players.map((p) => (
            <NameBar name={p.name} isMe={p.id === me?.id} truncateAt={20} key={p.id} />
          ))}
        </Stack>
      </Card.Body>
    </Card.Root>
  );
};

export default TeamArea;
