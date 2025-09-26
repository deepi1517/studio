'use server';
/**
 * @fileOverview This file defines a Genkit flow for suggesting flower image prompts.
 *
 * The flow takes no input and returns a list of suggested flower image prompts.
 * This allows users to quickly generate flower images even if they lack inspiration.
 *
 * @interface SuggestFlowerImagePromptsOutput
 * @function suggestFlowerImagePrompts - The main function to call to get prompt suggestions.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestFlowerImagePromptsOutputSchema = z.object({
  prompts: z.array(z.string()).describe('An array of suggested flower image prompts.'),
});
export type SuggestFlowerImagePromptsOutput = z.infer<
  typeof SuggestFlowerImagePromptsOutputSchema
>;

export async function suggestFlowerImagePrompts(): Promise<SuggestFlowerImagePromptsOutput> {
  return suggestFlowerImagePromptsFlow({});
}

const prompt = ai.definePrompt({
  name: 'suggestFlowerImagePromptsPrompt',
  prompt: `You are a creative AI assistant that suggests visually appealing flower image prompts.

  Please provide a list of diverse and interesting prompts that can be used to generate flower images.
  The prompts should vary in terms of flower types, colors, background styles, and artistic styles (e.g., photorealistic, surrealist).
  Do not include any introductory or concluding remarks. Only provide the list of prompts.
  The prompts should be detailed and descriptive, providing clear guidance for generating visually stunning flower images.
  Return 5 different prompts.
  Here's an example of the format I want you to return:\n  {
    "prompts": [
      "Generate a photorealistic image of a single, vibrant Peony in a rich red color. The background should be a soft, blurred dark emerald green, focusing all attention on the intricate petals and gentle morning sunlight.",
      "Create a surrealist digital painting of a biomechanical orchid. The petals are iridescent chrome and sapphire, and the stem is made of intricate steampunk brass gears. The background is a glowing, ethereal mist in a deep violet and electric blue palette. Ultra-detailed, cinematic lighting, 8K.",
      "A close-up, photorealistic image of a sunflower in a field at dusk. The petals are a deep gold, and the center is a rich brown. The background is a blurred mix of orange, purple, and red from the setting sun.",
      "Create a digital art piece that features a blue rose with water droplets on the petals. The background consists of other roses but with blurred, pastel colors.",
      "Design a 3D render of a tulip made of glass, resting on a reflective surface. The tulip is filled with a glowing, blue liquid, creating a mesmerizing light effect."
    ]
  }
  `,
  output: {schema: SuggestFlowerImagePromptsOutputSchema},
});

const suggestFlowerImagePromptsFlow = ai.defineFlow(
  {
    name: 'suggestFlowerImagePromptsFlow',
    inputSchema: z.object({}),
    outputSchema: SuggestFlowerImagePromptsOutputSchema,
  },
  async () => {
    const {output} = await prompt({});
    return output!;
  }
);
