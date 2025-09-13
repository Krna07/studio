'use client';

import { useState, useEffect, useRef } from 'react';
import type { Route, Bus, BusStop } from '@/lib/types';
import { Bus as BusIcon, Clock, CheckCircle, AlertCircle, Gauge } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { differenceInMinutes, parse, format, addMinutes } from 'date-fns';

interface RouteTimelineProps {
  route: Route;
  initialBus: Bus;
}

const STOP_ITEM_HEIGHT = 96; // height of each stop item in pixels

const timeToDate = (timeString: string) => parse(timeString, 'hh:mm a', new Date());

export function RouteTimeline({ route, initialBus }: RouteTimelineProps) {
  const [bus, setBus] = useState(initialBus);
  const [progress, setProgress] = useState(0); // 0 to 1, progress between stops
  const animationFrameId = useRef<number>();
  const [eta, setEta] = useState<Date | null>(null);
  const [speed, setSpeed] = useState(0); // in km/h

  useEffect(() => {
    let lastUpdateTime = performance.now();
    let currentProgress = 0;
    const journeyTimeBetweenStops = 10000; // 10 seconds for simulation
    const distanceBetweenStopsKm = 2; // Simulated distance in km

    const animate = (timestamp: number) => {
      const deltaTime = timestamp - lastUpdateTime;
      lastUpdateTime = timestamp;

      currentProgress += deltaTime;
      const progressPercentage = Math.min(currentProgress / journeyTimeBetweenStops, 1);
      
      setProgress(progressPercentage);
      
      const journeyTimeSeconds = journeyTimeBetweenStops / 1000;
      const currentSpeedKmh = (distanceBetweenStopsKm / journeyTimeSeconds) * 3600;
      setSpeed(Math.round(currentSpeedKmh));

      const remainingDistanceKm = distanceBetweenStopsKm * (1 - progressPercentage);
      const remainingTimeSeconds = (remainingDistanceKm / currentSpeedKmh) * 3600;
      setEta(addMinutes(new Date(), remainingTimeSeconds / 60));


      if (progressPercentage >= 1) {
        currentProgress = 0;
        setSpeed(0);
        setBus(prevBus => {
            const nextStopIndex = (prevBus.stopIndex + 1);
            if (nextStopIndex < route.stops.length) {
              const newBusState = { ...prevBus, stopIndex: nextStopIndex };
              
              // Simulate actual arrival time
              const nextStop = route.stops[nextStopIndex];
              const scheduledArrival = timeToDate(nextStop.scheduledArrivalTime);
              const delay = Math.random() > 0.7 ? Math.floor(Math.random() * 5) : 0; // 30% chance of delay
              const actualArrival = addMinutes(scheduledArrival, delay);
              nextStop.actualArrivalTime = format(actualArrival, 'hh:mm a');
              
              return newBusState;
            }
            // End of route
            if(animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
            return prevBus;
        });
      }
      
      if(bus.stopIndex < route.stops.length) {
        animationFrameId.current = requestAnimationFrame(animate);
      }
    };

    animationFrameId.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [route.stops, bus.stopIndex]);

  const lastPassedStopIndex = bus.stopIndex - 1;
  const busPosition = (lastPassedStopIndex) * STOP_ITEM_HEIGHT + (STOP_ITEM_HEIGHT * progress);

  const getStatus = (stop: BusStop, index: number) => {
    const hasArrived = index < bus.stopIndex || (index === bus.stopIndex && progress > 0.99);
    
    if (hasArrived && stop.actualArrivalTime) {
      const scheduled = timeToDate(stop.scheduledArrivalTime);
      const actual = timeToDate(stop.actualArrivalTime);
      const diff = differenceInMinutes(actual, scheduled);

      if (diff <= 0) return { text: 'Arrived', color: 'text-accent', icon: <CheckCircle className="w-3.5 h-3.5" /> };
      return { text: `Delayed by ${diff} min`, color: 'text-destructive', icon: <AlertCircle className="w-3.5 h-3.5" /> };
    }
    if (index === bus.stopIndex) {
        if (eta) {
            return { text: `ETA: ${format(eta, 'hh:mm a')}`, color: 'text-blue-400', icon: <Clock className="w-3.5 h-3.5" /> };
        }
    }
    return null;
  };

  return (
    <div className="relative pb-24">
      <div className="absolute left-6 w-1 bg-border/70 h-full" />
      
      <div 
        className="absolute left-6 transform -translate-x-1/2 transition-transform duration-1000 ease-linear"
        style={{ top: `${busPosition}px`}}
      >
        <div className="p-1.5 bg-accent rounded-full shadow-lg ring-4 ring-background">
          <BusIcon className="w-5 h-5 text-accent-foreground" />
        </div>
      </div>

      <div className="space-y-4">
        {route.stops.map((stop, index) => {
          const status = getStatus(stop, index);
          const hasPassed = index < bus.stopIndex;
          
          return (
            <div key={stop.id} className="flex items-start gap-4" style={{ minHeight: `${STOP_ITEM_HEIGHT}px` }}>
              <div className="relative z-10 mt-1">
                <div className={cn(
                    "w-4 h-4 rounded-full flex items-center justify-center", 
                    hasPassed ? "bg-primary" : "bg-border",
                    index === bus.stopIndex && "ring-4 ring-primary/30 bg-primary",
                )}>
                  {hasPassed && <CheckCircle className="w-3 h-3 text-primary-foreground"/>}
                </div>
              </div>
              <div className="flex-1">
                <p className={cn(
                    "font-semibold",
                    hasPassed ? "text-foreground" : "text-muted-foreground",
                    index === bus.stopIndex && "text-foreground font-bold"
                )}>
                  {stop.name}
                </p>
                <div className="text-xs text-muted-foreground flex gap-4">
                    <div className="flex items-center gap-1.5">
                       <p>Arr: <span className={cn(hasPassed && stop.actualArrivalTime && 'line-through')}>{stop.scheduledArrivalTime}</span> {hasPassed && stop.actualArrivalTime && <span className="font-semibold text-foreground">{stop.actualArrivalTime}</span>}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                       <p>Dep: <span>{stop.scheduledDepartureTime}</span></p>
                    </div>
                </div>
                 {status && (
                    <div className={cn("flex items-center gap-1.5 text-xs font-medium mt-1", status.color)}>
                        {status.icon}
                        <span>{status.text}</span>
                    </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
      
       {bus.stopIndex < route.stops.length ? (
         <Card className="mt-6 sticky bottom-4">
            <CardContent className="p-4">
                <div className="flex justify-between items-center">
                    <p className="text-center text-sm">
                        En route to <span className="font-bold">{route.stops[bus.stopIndex].name}</span>.
                    </p>
                    <div className="flex items-center gap-2 text-sm font-semibold">
                        <Gauge className="w-4 h-4 text-primary" />
                        <span>{speed} km/h</span>
                    </div>
                </div>
            </CardContent>
             <CardFooter className="p-2 bg-muted/50">
                <p className="text-xs text-muted-foreground text-center w-full">Updated just now</p>
            </CardFooter>
        </Card>
      ) : (
         <Card className="mt-6 sticky bottom-4">
            <CardContent className="p-4">
                 <p className="text-center text-sm font-bold">
                    This trip has ended.
                </p>
            </CardContent>
        </Card>
      )}
    </div>
  );
}
