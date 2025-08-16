'use server';

/**
 * @fileOverview Validates ranch rail foot measurements using AI to identify unusual or potentially incorrect data.
 *
 * - validateRailMeasurements - A function that validates the measurements.
 * - ValidateRailMeasurementsInput - The input type for the validateRailMeasurements function.
 * - ValidateRailMeasurementsOutput - The return type for the validateRailMeasurements function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ValidateRailMeasurementsInputSchema = z.object({
  length: z.number().describe('The length of the ranch rail foot.'),
  width: z.number().describe('The width of the ranch rail foot.'),
});
export type ValidateRailMeasurementsInput = z.infer<
  typeof ValidateRailMeasurementsInputSchema
>;

const ValidateRailMeasurementsOutputSchema = z.object({
  isValid: z.boolean().describe('Whether the provided measurements seem valid or not.'),
  explanation: z.string().describe('An explanation of why the measurements are valid or invalid.'),
});
export type ValidateRailMeasurementsOutput = z.infer<
  typeof ValidateRailMeasurementsOutputSchema
>;

export async function validateRailMeasurements(
  input: ValidateRailMeasurementsInput
): Promise<ValidateRailMeasurementsOutput> {
  return validateRailMeasurementsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'validateRailMeasurementsPrompt',
  input: {schema: ValidateRailMeasurementsInputSchema},
  output: {schema: ValidateRailMeasurementsOutputSchema},
  prompt: `You are an expert in ranch rail and solar panel installation.

You are provided with the length and width of a ranch rail foot.  Your job is to validate whether these measurements seem reasonable or not.

Consider common rail sizes.

Length: {{length}} inches
Width: {{width}} inches

Based on this data, determine if the ranch rail foot measurements are valid and provide a brief explanation.
Set the isValid field to true if the rail measurements are typical, and false otherwise.
`,
});

const validateRailMeasurementsFlow = ai.defineFlow(
  {
    name: 'validateRailMeasurementsFlow',
    inputSchema: ValidateRailMeasurementsInputSchema,
    outputSchema: ValidateRailMeasurementsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
