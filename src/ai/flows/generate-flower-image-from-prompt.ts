'use server';
/**
 * @fileOverview Generates a flower image based on a text prompt using a generative AI model.
 *
 * - generateFlowerImageFromPrompt - A function that generates the flower image.
 * - GenerateFlowerImageFromPromptInput - The input type for the generateFlowerImageFromPrompt function.
 * - GenerateFlowerImageFromPromptOutput - The return type for the generateFlowerImageFromPrompt function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateFlowerImageFromPromptInputSchema = z.object({
  prompt: z.string().describe('A text prompt describing the desired flower image.'),
});
export type GenerateFlowerImageFromPromptInput = z.infer<typeof GenerateFlowerImageFromPromptInputSchema>;

const GenerateFlowerImageFromPromptOutputSchema = z.object({
  flowerImageDataUri: z.string().describe('The generated flower image as a data URI.'),
});
export type GenerateFlowerImageFromPromptOutput = z.infer<typeof GenerateFlowerImageFromPromptOutputSchema>;

export async function generateFlowerImageFromPrompt(input: GenerateFlowerImageFromPromptInput): Promise<GenerateFlowerImageFromPromptOutput> {
  return generateFlowerImageFromPromptFlow(input);
}

const generateFlowerImageFromPromptFlow = ai.defineFlow(
  {
    name: 'generateFlowerImageFromPromptFlow',
    inputSchema: GenerateFlowerImageFromPromptInputSchema,
    outputSchema: GenerateFlowerImageFromPromptOutputSchema,
  },
  async input => {
    const {media} = await ai.generate({
      model: 'googleai/imagen-4.0-fast-generate-001',
      prompt: input.prompt,
    });

    if (!media) {
      throw new Error('No image was generated.');
    }

    return {flowerImageDataUri: media.url!};
  }
);
