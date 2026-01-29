
import { useCallback } from 'react';
import { StrategyType, UserWeights, LearningSessionRecord } from '../types';
import { WEIGHT_KEYS } from '../constants';

const LEARNING_RATE = 0.1; // Controls how quickly weights adapt
const BASELINE_ACCURACY = 0.75; // Assumed average performance

export const useAdaptiveLearning = () => {
  const getNextStrategies = useCallback((weights: UserWeights, isFirstSession: boolean): StrategyType[] => {
    if (isFirstSession) {
      return Object.values(StrategyType);
    }

    const strategies = Object.entries(weights) as [keyof UserWeights, number][];
    const totalWeight = strategies.reduce((sum, [, weight]) => sum + weight, 0);
    
    // Weighted random selection
    const weightedRandom = (): StrategyType => {
      let random = Math.random() * totalWeight;
      for (const [key, weight] of strategies) {
        random -= weight;
        if (random <= 0) {
          const strategyKey = key.split('_')[1].toUpperCase();
          switch(strategyKey) {
            case 'SEMANTIC': return StrategyType.SEMANTIC;
            case 'PHONETIC': return StrategyType.PHONETIC;
            case 'MORPHOLOGICAL': return StrategyType.MORPHOLOGICAL;
            case 'COLLOCATIONS': return StrategyType.COLLOCATIONS;
          }
        }
      }
      return StrategyType.SEMANTIC; // Fallback
    };
    
    const nextStrategies = new Set<StrategyType>();
    while (nextStrategies.size < 4) {
      nextStrategies.add(weightedRandom());
    }

    return Array.from(nextStrategies);
  }, []);

  const calculateNewWeights = useCallback((
    currentWeights: UserWeights,
    completedSession: Omit<LearningSessionRecord, 'id' | 'session_date'>
  ): UserWeights => {
    const { strategy_used, accuracy_rate } = completedSession;
    const weightKey = WEIGHT_KEYS[strategy_used];
    
    const oldWeight = currentWeights[weightKey];
    const performanceFactor = (accuracy_rate - BASELINE_ACCURACY); // Positive if better than baseline, negative if worse
    
    // Update weight based on performance
    let newWeight = oldWeight * (1 + (performanceFactor * LEARNING_RATE));
    newWeight = Math.max(0.1, newWeight); // Ensure weight doesn't drop to zero or negative

    const updatedWeights: UserWeights = { ...currentWeights, [weightKey]: newWeight };

    // Normalize weights to keep their sum constant, preventing runaway values
    const totalNewWeight = Object.values(updatedWeights).reduce((sum, w) => sum + w, 0);
    const totalOldWeight = Object.values(currentWeights).reduce((sum, w) => sum + w, 0);
    
    const normalizedWeights: UserWeights = {
        weight_semantic: (updatedWeights.weight_semantic / totalNewWeight) * totalOldWeight,
        weight_phonetic: (updatedWeights.weight_phonetic / totalNewWeight) * totalOldWeight,
        weight_morphological: (updatedWeights.weight_morphological / totalNewWeight) * totalOldWeight,
        weight_collocations: (updatedWeights.weight_collocations / totalNewWeight) * totalOldWeight,
    };
    
    return normalizedWeights;
  }, []);

  return { getNextStrategies, calculateNewWeights };
};
