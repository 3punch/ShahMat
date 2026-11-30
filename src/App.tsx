import { useState } from 'react';
import { aiDeploy, aiDraft } from './game/ai';
import type { Army, DeployedPiece } from './game/types';
import { BUDGET, TEAM_SIZE } from './game/types';
import DeployScreen from './components/DeployScreen';
import DraftScreen from './components/DraftScreen';
import GameScreen from './components/GameScreen';
import MainMenu from './components/MainMenu';

type Phase = 'menu' | 'draft' | 'deploy' | 'game';

interface Setups {
  gold: DeployedPiece[];
  azure: DeployedPiece[];
}

export default function App() {
  const [phase, setPhase] = useState<Phase>('menu');
  const [mode, setMode] = useState<'ai' | 'local'>('ai');
  const [draftSide, setDraftSide] = useState<'gold' | 'azure'>('gold');
  const [deploySide, setDeploySide] = useState<'gold' | 'azure'>('gold');
  const [armies, setArmies] = useState<{ gold: Army; azure: Army } | null>(null);
  const [setups, setSetups] = useState<Setups | null>(null);

  const start = (m: 'ai' | 'local') => {
    setMode(m);
    setDraftSide('gold');
    setDeploySide('gold');
    setArmies(null);
    setSetups(null);
    setPhase('draft');
  };

  const onDraftConfirm = (pieces: string[], kingId: string) => {
    if (draftSide === 'gold') {
      if (mode === 'ai') {
        const enemy: Army = { pieces: aiDraft(TEAM_SIZE, BUDGET), kingId: 'shah' };
        setArmies({ gold: { pieces, kingId }, azure: enemy });
        setDeploySide('gold');
        setPhase('deploy');
      } else {
        setArmies({ gold: { pieces, kingId }, azure: { pieces: [], kingId: 'shah' } });
        setDraftSide('azure');
      }
    } else {
      setArmies((prev) => ({ ...prev!, azure: { pieces, kingId } }));
      setDeploySide('gold');
      setPhase('deploy');
    }
  };

  const onDeployConfirm = (setup: DeployedPiece[]) => {
    if (deploySide === 'gold') {
      if (mode === 'ai') {
        const enemyArmy = armies!.azure;
        const enemySetup = aiDeploy(enemyArmy.pieces, enemyArmy.kingId, 'azure');
        setSetups({ gold: setup, azure: enemySetup });
        setPhase('game');
      } else {
        setSetups({ gold: setup, azure: [] });
        setDeploySide('azure');
      }
    } else {
      setSetups((prev) => ({ gold: prev!.gold, azure: setup }));
      setPhase('game');
    }
  };

  const toMenu = () => {
    setPhase('menu');
    setArmies(null);
    setSetups(null);
  };

  if (phase === 'menu') return <MainMenu onChoose={start} />;

  if (phase === 'draft') {
    return <DraftScreen key={draftSide} side={draftSide} onConfirm={onDraftConfirm} />;
  }

  if (phase === 'deploy' && armies) {
    const army = deploySide === 'gold' ? armies.gold : armies.azure;
    return (
      <DeployScreen
        key={deploySide}
        army={army.pieces}
        kingId={army.kingId}
        side={deploySide}
        onConfirm={onDeployConfirm}
      />
    );
  }

  if (phase === 'game' && setups) {
    return (
      <GameScreen mode={mode} goldSetup={setups.gold} azureSetup={setups.azure} onExit={toMenu} />
    );
  }

  // fallback
  return <MainMenu onChoose={start} />;
}
