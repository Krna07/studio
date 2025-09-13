'use server';

/**
 * @fileOverview This file defines a Genkit flow for calculating the estimated time of arrival (ETA) for buses.
 *
 * - calculateArrivalTime - A function that calculates the ETA for a bus route.
 * - CalculateArrivalTimeInput - The input type for the calculateArrivalTime function.
 * - CalculateArrivalTimeOutput - The return type for the calculateArrivalTime function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CalculateArrivalTimeInputSchema = z.object({
  routeId: z.string().describe('The ID of the bus route.'),
  currentLocation: z.object({
    latitude: z.number().describe('The current latitude of the bus.'),
    longitude: z.number().describe('The current longitude of the bus.'),
  }).describe('The current location of the bus.'),
  destination: z.object({
    latitude: z.number().describe('The latitude of the destination bus stop.'),
    longitude: z.number().describe('The longitude of the destination bus stop.'),
  }).describe('The destination bus stop.'),
  scheduledArrivalTime: z.string().describe('The scheduled arrival time at the destination.'),
  historicalTrafficData: z.string().describe('Historical traffic data for the route.'),
  realTimeTrafficData: z.string().describe('Real-time traffic data for the route.'),
});

export type CalculateArrivalTimeInput = z.infer<typeof CalculateArrivalTimeInputSchema>;

const CalculateArrivalTimeOutputSchema = z.object({
  estimatedArrivalTime: z.string().describe('The estimated time of arrival at the destination, considering traffic and delays.'),
  delayInMinutes: z.number().describe('The estimated delay in minutes.'),
  confidence: z.number().describe('The confidence level of the ETA prediction (0-1).'),
});

export type CalculateArrivalTimeOutput = z.infer<typeof CalculateArrivalTimeOutputSchema>;

export async function calculateArrivalTime(input: CalculateArrivalTimeInput): Promise<CalculateArrivalTimeOutput> {
  return calculateArrivalTimeFlow(input);
}

const calculateArrivalTimePrompt = ai.definePrompt({
  name: 'calculateArrivalTimePrompt',
  input: {schema: CalculateArrivalTimeInputSchema},
  output: {schema: CalculateArrivalTimeOutputSchema},
  prompt: `You are an expert transportation planner. Calculate the estimated arrival time (ETA) for a bus.

  Take into account the following information:

  Route ID: {{{routeId}}}
  Current Location: Latitude: {{{currentLocation.latitude}}}, Longitude: {{{currentLocation.longitude}}}
  Destination: Latitude: {{{destination.latitude}}}, Longitude: {{{destination.longitude}}}
  Scheduled Arrival Time: {{{scheduledArrivalTime}}}
  Historical Traffic Data: {{{historicalTrafficData}}}
  Real-time Traffic Data: {{{realTimeTrafficData}}}

  Based on this information, provide the estimated arrival time, the delay in minutes, and a confidence level (0-1) for the prediction.
  Be very conservative about the confidence value. If there is little real-time data, the confidence should be low.
  If the real-time data confirms the historical data, then confidence should be higher.
  `,
});

const calculateArrivalTimeFlow = ai.defineFlow(
  {
    name: 'calculateArrivalTimeFlow',
    inputSchema: CalculateArrivalTimeInputSchema,
    outputSchema: CalculateArrivalTimeOutputSchema,
  },
  async input => {
    const {output} = await calculateArrivalTimePrompt(input);
    return output!;
  }
);
