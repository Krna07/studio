'use client';

import { useState, useEffect, useRef } from 'react';
import type { Route, Bus, BusStop } from '@/lib/types';
import { Bus as BusIcon, Clock, CheckCircle, AlertCircle, Gauge, Milestone } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { differenceInMinutes, parse, format, addMinutes } from 'date-fns';

interface RouteTimelineProps {
  route: Route;
  initialBus: Bus;
}

const STOP_ITEM_HEIGHT = 112; // height of each stop item in pixels

const timeToDate = (timeString: string) => {
  if (!timeString) return new Date();
  return parse(timeString, 'hh:mm a', new Date());
};

export function RouteTimeline({ route, initialBus }: RouteTimelineProps) {
  const [bus, setBus] = useState(initialBus);
  const [progress, setProgress] = useState(0); // 0 to 1, progress between stops
  const [eta, setEta] = useState<Date | null>(null);
  const [speed, setSpeed] = useState(0); // in km/h
  const animationFrameId = useRef<number>();
  const journeyProgressRef = useRef({ lastUpdateTime: performance.now(), journeyTimeElapsed: 0 });

  useEffect(() => {
    // Reset journey progress when bus or route changes
    journeyProgressRef.current = { lastUpdateTime: performance.now(), journeyTimeElapsed: 0 };
    setBus(initialBus);
    setProgress(0);
    if(animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
    animationFrameId.current = requestAnimationFrame(animate);
    
    // an empty function is returned here because the animate function is defined below, which is not in scope.
    // The cleanup is handled in the main useEffect return.
  }, [route, initialBus]);


  const animate = (timestamp: number) => {
      const { lastUpdateTime, journeyTimeElapsed } = journeyProgressRef.current;
      const deltaTime = timestamp - lastUpdateTime;
      journeyProgressRef.current.lastUpdateTime = timestamp;

      const currentStopIndex = bus.stopIndex;
      const lastStopIndex = currentStopIndex - 1;

      if (currentStopIndex >= route.stops.length || lastStopIndex < 0) {
        setSpeed(0);
        if(animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
        return; // End of route
      }
      
      const lastStop = route.stops[lastStopIndex];
      const nextStop = route.stops[currentStopIndex];
      const distanceBetweenStopsKm = (nextStop.distanceFromStart || 0) - (lastStop.distanceFromStart || 0);

      const averageSpeedKmh = 35; // Target average speed
      
      if (distanceBetweenStopsKm <= 0) {
        setProgress(1);
      } else {
        const journeyTimeBetweenStopsMs = (distanceBetweenStopsKm / averageSpeedKmh) * 3600 * 1000;
        
        const newJourneyTimeElapsed = journeyTimeElapsed + deltaTime;
        journeyProgressRef.current.journeyTimeElapsed = newJourneyTimeElapsed;
        
        const progressPercentage = Math.min(newJourneyTimeElapsed / journeyTimeBetweenStopsMs, 1);
        setProgress(progressPercentage);
        
        const currentSpeedKmh = averageSpeedKmh + (Math.sin(timestamp / 2000) * 10);
        setSpeed(Math.max(0, Math.round(currentSpeedKmh)));

        const remainingDistanceKm = distanceBetweenStopsKm * (1 - progressPercentage);
        
        if (currentSpeedKmh > 0) {
            const remainingTimeHours = remainingDistanceKm / currentSpeedKmh;
            const remainingTimeMinutes = remainingTimeHours * 60;
            setEta(addMinutes(new Date(), remainingTimeMinutes));
        } else {
            setEta(null);
        }

        if (progressPercentage >= 1) {
          // Reached the next stop
          journeyProgressRef.current.journeyTimeElapsed = 0; // Reset for next leg
          setSpeed(0);
          setProgress(0);
          
          setBus(prevBus => {
              const nextStopIndex = (prevBus.stopIndex + 1);
              if (nextStopIndex < route.stops.length) {
                const newlyArrivedStop = route.stops[prevBus.stopIndex];
                if (newlyArrivedStop) {
                    const scheduledArrival = timeToDate(newlyArrivedStop.scheduledArrivalTime);
                    // Simulate delay/early arrival
                    const delay = Math.random() > 0.7 ? Math.floor(Math.random() * 5) : -Math.floor(Math.random() * 2); 
                    const actualArrival = addMinutes(scheduledArrival, delay);
                    newlyArrivedStop.actualArrivalTime = format(actualArrival, 'hh:mm a');
                }
                
                return { ...prevBus, stopIndex: nextStopIndex };
              }
              // End of the route
              if(animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
              return prevBus;
          });
          return; // Skip requesting another frame until state is updated
        }
      }
      
      animationFrameId.current = requestAnimationFrame(animate);
    };

  useEffect(() => {
    // This effect now correctly depends on `bus` and will re-run `animate`
    if(animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
    animationFrameId.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [bus, route.stops]);

  const lastPassedStopIndex = bus.stopIndex - 1;
  const busPosition = (lastPassedStopIndex) * STOP_ITEM_HEIGHT + (STOP_ITEM_HEIGHT * progress);

  const getStatus = (stop: BusStop, index: number) => {
    const hasArrived = index < bus.stopIndex;
    
    if (hasArrived && stop.actualArrivalTime) {
      const scheduled = timeToDate(stop.scheduledArrivalTime);
      const actual = timeToDate(stop.actualArrivalTime);
      const diff = differenceInMinutes(actual, scheduled);

      if (diff < -1) return { text: `Arrived ${Math.abs(diff)} min early`, color: 'text-accent', icon: <CheckCircle className="w-3.5 h-3.5" /> };
      if (diff <= 1) return { text: 'Arrived on time', color: 'text-accent', icon: <CheckCircle className="w-3.5 h-3.5" /> };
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
        className="absolute left-6 transform -translate-x-1/2 transition-transform duration-100 ease-linear"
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
          const distance = stop.distanceFromStart !== undefined && index > 0 && route.stops[index-1]
            ? (stop.distanceFromStart - (route.stops[index-1].distanceFromStart || 0)).toFixed(1)
            : null;
          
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
                <div className="text-xs text-muted-foreground flex items-center gap-4">
                    <div className="flex items-center gap-1.5">
                       <p>Arr: <span className={cn(hasPassed && stop.actualArrivalTime && 'line-through')}>{stop.scheduledArrivalTime}</span> {hasPassed && stop.actualArrivalTime && <span className="font-semibold text-foreground">{stop.actualArrivalTime}</span>}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                       <p>Dep: <span>{stop.scheduledDepartureTime}</span></p>
                    </div>
                </div>
                {distance && (
                  <div className="text-xs text-muted-foreground flex items-center gap-1.5 mt-1">
                    <Milestone className="w-3 h-3" />
                    <span>{distance} km to next stop</span>
                  </div>
                )}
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
                        En route to <span className="font-bold">{route.stops[bus.stopIndex]?.name || 'destination'}</span>.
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
