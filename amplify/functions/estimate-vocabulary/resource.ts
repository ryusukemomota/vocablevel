import { defineFunction } from '@aws-amplify/backend';

export const estimateVocabulary = defineFunction({
  name: 'estimate-vocabulary',
  entry: './handler.ts',
  timeoutSeconds: 10,
  memoryMB: 256,
});
