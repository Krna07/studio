'use client';

import { useState } from 'react';
import type { Bus, Route } from '@/lib/types';
import { calculateArrivalTime } from '@/ai/flows/calculate-arrival-time';
import { Button } from '@/components/ui/button';
import { Clock, Loader2, Sparkles } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

interface ETACalculatorProps {
  bus: Bus;
  route: Route;
}

export function ETACalculator({ bus, route }: ETACalculatorProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [etaResult, setEtaResult] = useState<{ estimatedArrivalTime: string; delayInMinutes: number } | null>(null);
  const { toast } = useToast();

  const handleCalculateEta = async () => {
    setIsLoading(true);
    setEtaResult(null);
    try {
      const destinationStop = route.stops[bus.stopIndex];
      if (!destinationStop) {
        throw new Error('Next stop information not available.');
      }
      
      const result = await calculateArrivalTime({
        routeId: route.id,
        currentLocation: bus.currentLocation,
        destination: { latitude: destinationStop.position.x, longitude: destinationStop.position.y }, // Using position as placeholder
        scheduledArrivalTime: destinationStop.scheduledTime,
        historicalTrafficData: 'Moderate traffic on weekdays, light on weekends.',
        realTimeTrafficData: 'Light traffic currently reported.',
      });
      setEtaResult(result);
    } catch (error) {
      console.error('Failed to calculate ETA:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not calculate ETA at this time.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Popover onOpenChange={(open) => !open && setEtaResult(null)}>
        <PopoverTrigger asChild>
            <Button variant="ghost" size="sm" onClick={handleCalculateEta} disabled={isLoading}>
                {isLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                    <Sparkles className="mr-2 h-4 w-4 text-amber-400" />
                )}
                AI ETA
            </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80">
            <div className="grid gap-4">
                <div className="space-y-2">
                    <h4 className="font-medium leading-none">AI-Powered ETA</h4>
                    <p className="text-sm text-muted-foreground">
                        Estimated arrival at next stop: <span className="font-bold">{route.stops[bus.stopIndex]?.name || 'N/A'}</span>.
                    </p>
                </div>
                {isLoading && (
                    <div className="flex items-center justify-center p-4">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                )}
                {etaResult && (
                    <div className="p-4 bg-muted rounded-lg space-y-2">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">Est. Arrival:</span>
                            <span className="font-bold text-accent">{etaResult.estimatedArrivalTime}</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">Predicted Delay:</span>
                            <span className="font-bold text-destructive">
                                {etaResult.delayInMinutes > 0 ? `${etaResult.delayInMinutes} min` : 'On Time'}
                            </span>
                        </div>
                    </div>
                )}
            </div>
        </PopoverContent>
    </Popover>
  );
}
