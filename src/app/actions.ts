'use server';

import {
  explainFdCalculation,
  type ExplainFdCalculationInput,
} from '@/ai/flows/explain-fd-calculation';
import { z } from 'zod';

// We define the input schema here again to ensure type safety at the action boundary.
const ActionInputSchema = z.object({
  fdAmount: z.number(),
  interestRate: z.number(),
  period: z.number(),
  compoundingFrequency: z.string(),
  maturityAmount: z.number(),
  totalInterest: z.number(),
});

export async function getAiExplanation(input: ExplainFdCalculationInput) {
  try {
    // Validate input on the server side
    const validatedInput = ActionInputSchema.parse(input);
    const result = await explainFdCalculation(validatedInput);
    return { success: true, explanation: result.explanation };
  } catch (error) {
    console.error('Error getting AI explanation:', error);
    if (error instanceof z.ZodError) {
      return { success: false, error: 'Invalid input provided.' };
    }
    return { success: false, error: 'Failed to get AI explanation. Please try again.' };
  }
}
