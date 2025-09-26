'use server';

/**
 * @fileOverview Explains the FD calculation, providing tips if the calculated returns seem surprisingly low or high.
 *
 * - explainFdCalculation - A function that handles the explanation of the FD calculation.
 * - ExplainFdCalculationInput - The input type for the explainFdCalculation function.
 * - ExplainFdCalculationOutput - The return type for the explainFdCalculation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExplainFdCalculationInputSchema = z.object({
  fdAmount: z.number().describe('The fixed deposit amount.'),
  interestRate: z.number().describe('The interest rate (as a percentage).'),
  period: z.number().describe('The period in years.'),
  compoundingFrequency: z.string().describe('The compounding frequency (e.g., annually, quarterly, monthly).'),
  maturityAmount: z.number().describe('The calculated maturity amount.'),
  totalInterest: z.number().describe('The calculated total interest earned.'),
});
export type ExplainFdCalculationInput = z.infer<typeof ExplainFdCalculationInputSchema>;

const ExplainFdCalculationOutputSchema = z.object({
  explanation: z.string().describe('An explanation of the FD calculation, including tips if the returns seem surprisingly low or high.'),
});
export type ExplainFdCalculationOutput = z.infer<typeof ExplainFdCalculationOutputSchema>;

export async function explainFdCalculation(input: ExplainFdCalculationInput): Promise<ExplainFdCalculationOutput> {
  return explainFdCalculationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'explainFdCalculationPrompt',
  input: {schema: ExplainFdCalculationInputSchema},
  output: {schema: ExplainFdCalculationOutputSchema},
  prompt: `You are a financial advisor explaining a fixed deposit (FD) calculation to a user.

The user has provided the following information:
- FD Amount: {{fdAmount}}
- Interest Rate: {{interestRate}}%
- Period: {{period}} years
- Compounding Frequency: {{compoundingFrequency}}
- Maturity Amount: {{maturityAmount}}
- Total Interest Earned: {{totalInterest}}

Explain how the maturity amount and total interest earned were calculated based on the provided inputs. If the calculated total interest earned seems surprisingly low or high for the given FD amount, interest rate, and period, provide potential reasons and tips for the user to consider. For example, suggest adjusting the FD amount, interest rate, or period, or finding better offers from other financial institutions. Provide specific examples if possible.
`,
});

const explainFdCalculationFlow = ai.defineFlow(
  {
    name: 'explainFdCalculationFlow',
    inputSchema: ExplainFdCalculationInputSchema,
    outputSchema: ExplainFdCalculationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
