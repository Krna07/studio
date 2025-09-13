'use client';

import { useState } from 'react';
import type { Route } from '@/lib/types';
import { predictRouteDelays } from '@/ai/flows/predict-route-delays';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from './ui/button';
import { Loader2, Sparkles, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';

interface DelayPredictionDialogProps {
  route: Route;
}

export function DelayPredictionDialog({ route }: DelayPredictionDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [prediction, setPrediction] = useState<{ predictedDelayMinutes: number; explanation: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handlePrediction = async () => {
    setIsLoading(true);
    setError(null);
    setPrediction(null);
    try {
      const result = await predictRouteDelays({
        routeId: route.id,
        currentTrafficConditions: 'Light traffic, one minor accident reported near City Hall.',
        historicalTrafficData: 'Route is typically congested during evening rush hour (4-6 PM).',
      });
      setPrediction(result);
    } catch (e) {
      console.error('Failed to predict delays:', e);
      setError('Could not retrieve delay prediction. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (open) {
      handlePrediction();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Sparkles className="mr-2 h-4 w-4 text-amber-400" />
          Predict Delays
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>AI Delay Prediction for {route.name}</DialogTitle>
          <DialogDescription>
            Using real-time and historical data to forecast potential delays.
          </DialogDescription>
        </DialogHeader>
        <div className="mt-4 min-h-[200px] flex items-center justify-center">
          {isLoading && <Loader2 className="h-10 w-10 animate-spin text-primary" />}
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          {prediction && (
            <div className="w-full space-y-4">
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Predicted Delay</p>
                <p className={`text-5xl font-bold ${prediction.predictedDelayMinutes > 0 ? 'text-destructive' : 'text-accent'}`}>
                  {prediction.predictedDelayMinutes > 0 ? `~${prediction.predictedDelayMinutes} min` : 'On Time'}
                </p>
              </div>
              <Alert>
                <Sparkles className="h-4 w-4" />
                <AlertTitle>AI Analysis</AlertTitle>
                <AlertDescription>{prediction.explanation}</AlertDescription>
              </Alert>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
