import { CardDefSchema, type CardDef } from '../schema';
import type { Modifier } from '../../engine/types';

type CardInput = Omit<CardDef, 'targets' | 'isQuest' | 'exhausts' | 'retains' | 'sockets'> &
  Partial<Pick<CardDef, 'targets' | 'isQuest' | 'exhausts' | 'retains' | 'sockets'>>;

export function card(input: CardInput): CardDef {
  const parsed = CardDefSchema.parse({ targets: 'one', isQuest: false, exhausts: false, retains: false, sockets: 1, ...input });
  return parsed;
}

export function mod(id: string, source: string, stat: string, op: Modifier['op'], value: number, extra?: Partial<Modifier>): Modifier {
  return { id, source, stat, op, value, ...extra };
}
