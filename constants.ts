
import { StrategyType } from './types';

export const STRATEGY_CONFIG: Record<StrategyType, { color: string; icon: string; description: string }> = {
  [StrategyType.SEMANTIC]: {
    color: 'bg-blue-500',
    icon: '🧠',
    description: 'למד מילים לפי משמעות ונושאים משותפים',
  },
  [StrategyType.PHONETIC]: {
    color: 'bg-green-500',
    icon: '🗣️',
    description: 'למד מילים לפי צלילים ודמיון פונטי',
  },
  [StrategyType.MORPHOLOGICAL]: {
    color: 'bg-purple-500',
    icon: '🏗️',
    description: 'למד מילים לפי מבנה, שורש וצורות דומות',
  },
  [StrategyType.COLLOCATIONS]: {
    color: 'bg-red-500',
    icon: '🤝',
    description: 'למד מילים המופיעות יחד בביטויים נפוצים',
  },
};

export const WEIGHT_KEYS: Record<StrategyType, keyof import('./types').UserWeights> = {
    [StrategyType.SEMANTIC]: 'weight_semantic',
    [StrategyType.PHONETIC]: 'weight_phonetic',
    [StrategyType.MORPHOLOGICAL]: 'weight_morphological',
    [StrategyType.COLLOCATIONS]: 'weight_collocations',
};
