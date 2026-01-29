
export enum StrategyType {
  SEMANTIC = 'Semantic Tag',
  PHONETIC = 'Phonetic Tag',
  MORPHOLOGICAL = 'Morphological Tag',
  COLLOCATIONS = 'Collocations',
}

export interface Word {
  id: number;
  english: string;
  hebrew: string;
  pos?: string;
  definition_en?: string;
  definition_he?: string;
  example_eng?: string;
  example_heb?: string;
  wordRoot?: string;
  semanticTag?: string;
  phoneticTag?: string;
  morphologicalTag?: string;
  collocations?: string;
}

export interface UserWeights {
  weight_semantic: number;
  weight_phonetic: number;
  weight_morphological: number;
  weight_collocations: number;
}

// A concrete set of words presented to the user for a learning session.
export interface LearningSet {
  title: string;
  words: Word[];
  strategy: StrategyType; // Kept for internal tracking
}

export interface LearningSessionRecord {
  id: string;
  user_id?: string;
  strategy_used: StrategyType;
  total_words: number;
  correct_answers: number;
  accuracy_rate: number;
  avg_response_time_ms: number;
  session_date: string;
}
