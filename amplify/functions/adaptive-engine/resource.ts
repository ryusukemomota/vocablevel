import { defineFunction } from '@aws-amplify/backend';

export const adaptiveEngine = defineFunction({
  name: 'adaptive-engine',
  entry: './handler.ts',
  timeoutSeconds: 15,
  memoryMB: 256,
});
