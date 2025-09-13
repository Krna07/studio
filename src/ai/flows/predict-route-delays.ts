// This is a server-side file.
'use server';
/**
 * @fileOverview Predicts potential time delays on a selected route using historic and real-time traffic data.
 *
 * - predictRouteDelays - A function that predicts route delays.
 * - PredictRouteDelaysInput - The input type for the predictRouteDelays function.
 * - PredictRouteDelaysOutput - The return type for the predictRouteDelays function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PredictRouteDelaysInputSchema = z.object({
  routeId: z.string().describe('The ID of the route to predict delays for.'),
  currentTrafficConditions: z.string().describe('Real-time traffic conditions for the route.'),
  historicalTrafficData: z.string().describe('Historical traffic data for the route.'),
});
export type PredictRouteDelaysInput = z.infer<typeof PredictRouteDelaysInputSchema>;

const PredictRouteDelaysOutputSchema = z.object({
  predictedDelayMinutes: z.number().describe('The predicted delay in minutes for the route.'),
  explanation: z.string().describe('An explanation of why the delay is predicted.'),
});
export type PredictRouteDelaysOutput = z.infer<typeof PredictRouteDelaysOutputSchema>;

export async function predictRouteDelays(input: PredictRouteDelaysInput): Promise<PredictRouteDelaysOutput> {
  return predictRouteDelaysFlow(input);
}

const predictRouteDelaysPrompt = ai.definePrompt({
  name: 'predictRouteDelaysPrompt',
  input: {schema: PredictRouteDelaysInputSchema},
  output: {schema: PredictRouteDelaysOutputSchema},
  prompt: `You are a route delay prediction expert.  Given the following information, predict the delay in minutes for the route.

Route ID: {{{routeId}}}
Current Traffic Conditions: {{{currentTrafficConditions}}}
Historical Traffic Data: {{{historicalTrafficData}}}

Consider current and historical data to give an estimate of likely delays in minutes.
Explain your reasoning.`,
});

const predictRouteDelaysFlow = ai.defineFlow(
  {
    name: 'predictRouteDelaysFlow',
    inputSchema: PredictRouteDelaysInputSchema,
    outputSchema: PredictRouteDelaysOutputSchema,
  },
  async input => {
    const {output} = await predictRouteDelaysPrompt(input);
    return output!;
  }
);
