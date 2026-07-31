/**
 * Vocabulary Data Seeding Script
 *
 * Usage: npm run seed
 *
 * Seeds the Word table in DynamoDB with vocabulary data from data/vocabulary/
 * Requires Amplify sandbox or deployed backend to be running.
 */

import { Amplify } from 'aws-amplify';
import { generateClient } from 'aws-amplify/data';
import type { Schema } from '../amplify/data/resource';
import words from '../data/vocabulary/sample-words.json';

// Load amplify outputs
import outputs from '../amplify_outputs.json';

Amplify.configure(outputs);
const client = generateClient<Schema>();

async function seedWords() {
  console.log(`Seeding ${words.length} words...`);

  let successCount = 0;
  let errorCount = 0;

  for (const word of words) {
    try {
      await client.models.Word.create({
        word: word.word,
        meaning: word.meaning,
        level: word.level,
        category: word.category,
        partOfSpeech: word.partOfSpeech,
      });
      successCount++;
      if (successCount % 100 === 0) {
        console.log(`  Progress: ${successCount}/${words.length}`);
      }
    } catch (error) {
      errorCount++;
      console.error(`  Error seeding "${word.word}":`, error);
    }
  }

  console.log(`\nSeeding complete!`);
  console.log(`  Success: ${successCount}`);
  console.log(`  Errors: ${errorCount}`);
}

seedWords().catch(console.error);
