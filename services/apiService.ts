
import { supabase } from './supabaseClient';
import { Word, UserWeights, LearningSessionRecord } from '../types';

export const fetchWords = async (): Promise<Word[]> => {
  const { data, error } = await supabase.from('band3PDG').select('*');
  if (error) {
    console.error('Error fetching words:', error);
    throw error;
  }
  // Map snake_case columns to camelCase if necessary, though the provided schema doesn't have them.
  // The 'Word Root' column name has a space, Supabase handles this.
  return data.map(word => ({
    ...word,
    wordRoot: word['Word Root'],
    semanticTag: word['Semantic Tag'],
    phoneticTag: word['Phonetic Tag'],
    morphologicalTag: word['Morphological Tag'],
    collocations: word['Collocations'],
  }));
};

export const fetchUserWeights = async (): Promise<UserWeights> => {
  // Assuming a single-user scenario for now, fetching the first user's weights.
  const { data, error } = await supabase
    .from('User_Learning_Weights')
    .select('weight_semantic, weight_phonetic, weight_morphological, weight_collocations')
    .limit(1)
    .single();

  if (error) {
    console.error('Error fetching user weights:', error);
    // If no weights exist, create a default entry.
    if (error.code === 'PGRST116') {
        const { data: newData, error: newError } = await supabase
            .from('User_Learning_Weights')
            .insert({
                weight_semantic: 1.0,
                weight_phonetic: 1.0,
                weight_morphological: 1.0,
                weight_collocations: 1.0,
            })
            .select()
            .single();
        if(newError) throw newError;
        return newData;
    }
    throw error;
  }
  return data;
};

export const updateUserWeights = async (newWeights: UserWeights): Promise<UserWeights> => {
  // For now, updating the first entry. A real app would use a user ID.
  const { data: existing, error: findError } = await supabase.from('User_Learning_Weights').select('id').limit(1).single();
  if (findError) {
      console.error('Could not find weights to update:', findError);
      throw findError;
  }

  const { data, error } = await supabase
    .from('User_Learning_Weights')
    .update(newWeights)
    .eq('id', existing.id)
    .select()
    .single();
  
  if (error) {
    console.error('Error updating user weights:', error);
    throw error;
  }
  return data;
};

export const saveLearningSession = async (
  sessionData: Omit<LearningSessionRecord, 'id' | 'session_date' | 'accuracy_rate'> & {accuracy_rate: number}
): Promise<LearningSessionRecord> => {
  // The user_id would be dynamic in a real auth system.
  const { data, error } = await supabase
    .from('learning_sessions')
    .insert(sessionData)
    .select()
    .single();

  if (error) {
    console.error('Error saving learning session:', error);
    throw error;
  }
  return data;
};
