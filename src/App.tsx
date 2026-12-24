import { useEffect } from 'react';
import { useGameStore } from './ui/store';
import { TitleSetup } from './ui/components/TitleSetup';
import { MapView } from './ui/components/MapView';
import { CombatArena } from './ui/components/CombatArena';
import { EventModal } from './ui/components/EventModal';
import { RewardModal } from './ui/components/RewardModal';
import { VictoryModal } from './ui/components/VictoryModal';
import { audioSynth } from './audio/synth';

export default function App() {
  const { run, loadFromStorage } = useGameStore();

  useEffect(() => {
    loadFromStorage();
    const handleClick = () => audioSynth.init();
    window.addEventListener('click', handleClick, { once: true });
    return () => window.removeEventListener('click', handleClick);
  }, [loadFromStorage]);

  if (!run) {
    return <TitleSetup />;
  }

  switch (run.phase) {
    case 'ancient_intro':
      return <EventModal mode="ancient" />;
    case 'map':
      return <MapView />;
    case 'combat':
      return <CombatArena />;
    case 'reward':
    case 'treasure':
      return <RewardModal />;
    case 'event':
      return <EventModal mode="event" />;
    case 'campfire':
      return <EventModal mode="campfire" />;
    case 'merchant':
      return <EventModal mode="merchant" />;
    case 'victory':
    case 'endless_choice':
      return <VictoryModal />;
    case 'game_over':
      return <VictoryModal defeated />;
    default:
      return <MapView />;
  }
}
