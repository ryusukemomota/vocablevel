import { defineFunction } from '@aws-amplify/backend';

export const checkBadges = defineFunction({
  name: 'check-badges',
  entry: './handler.ts',
  timeoutSeconds: 10,
  memoryMB: 256,
});
