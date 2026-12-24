// Procedural entity sprite definitions - multi-part rigs

export interface SpritePart {
  shape: 'rect' | 'circle' | 'polygon' | 'line';
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  rotation?: number;
}

export interface EntityRig {
  body: SpritePart;
  head: SpritePart;
  weapon: SpritePart;
  shield?: SpritePart;
  aura?: SpritePart;
}

const CLASS_COLORS: Record<string, string> = {
  titan: '#d64545',
  necromancer: '#4589d6',
  mercenary: '#45b36b',
};

export function getClassRig(classId: string): EntityRig {
  const color = CLASS_COLORS[classId] ?? '#888';
  return {
    body: { shape: 'rect', x: 0, y: 10, width: 40, height: 50, color },
    head: { shape: 'circle', x: 0, y: -10, width: 24, height: 24, color: '#e0e0e8' },
    weapon: { shape: 'rect', x: 25, y: 15, width: 8, height: 35, color: '#c99a3b', rotation: 15 },
    shield: classId === 'titan' ? { shape: 'polygon', x: -25, y: 15, width: 20, height: 30, color: '#888' } : undefined,
    aura: classId === 'necromancer' ? { shape: 'circle', x: 0, y: 0, width: 60, height: 60, color: '#9b59b6' } : undefined,
  };
}

export function getEnemyRig(enemyDefId: string, isElite: boolean, isBoss: boolean): EntityRig {
  const scale = isBoss ? 1.5 : isElite ? 1.2 : 1.0;
  const color = isBoss ? '#9b59b6' : isElite ? '#c99a3b' : '#888';
  return {
    body: { shape: 'rect', x: 0, y: 10 * scale, width: 36 * scale, height: 44 * scale, color },
    head: { shape: 'circle', x: 0, y: -8 * scale, width: 20 * scale, height: 20 * scale, color: '#666' },
    weapon: { shape: 'rect', x: 22 * scale, y: 12 * scale, width: 6 * scale, height: 30 * scale, color: '#666' },
    aura: isElite || isBoss ? { shape: 'circle', x: 0, y: 30 * scale, width: 50 * scale, height: 20 * scale, color: '#c99a3b' } : undefined,
  };
}
