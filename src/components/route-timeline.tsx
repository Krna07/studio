'use client';

import { useState, useEffect, useRef } from 'react';
import type { Route, Bus } from '@/lib/types';
import { Bus as BusIcon, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardFooter } from '@/components/ui/card';

interface RouteTimelineProps {
  route: Route;
  initialBus: Bus;
}

const STOP_ITEM_HEIGHT = 80; // height of each stop item in pixels

export function RouteTimeline({ route, initialBus }: RouteTimelineProps) {
  const [bus, setBus] = useState(initialBus);
  const [progress, setProgress] = useState(0); // 0 to 1, progress between stops
  const animationFrameId = useRef<number>();

  useEffect(() => {
    let lastUpdateTime = performance.now();
    let currentProgress = 0;

    const animate = (timestamp: number) => {
      const deltaTime = timestamp - lastUpdateTime;
      lastUpdateTime = timestamp;
      
      const speed = 0.00005; // progress per millisecond
      currentProgress += speed * deltaTime;

      if (currentProgress >= 1) {
        currentProgress = 0;
        setBus(prevBus => {
            const nextStopIndex = (prevBus.stopIndex + 1) % route.stops.length;
            return { ...prevBus, stopIndex: nextStopIndex };
        });
      }
      
      setProgress(currentProgress);
      animationFrameId.current = requestAnimationFrame(animate);
    };

    animationFrameId.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [route.stops.length]);

  const busPosition = (bus.stopIndex - 1 + progress) * STOP_ITEM_HEIGHT + STOP_ITEM_HEIGHT / 2;
  const currentStopIndex = bus.stopIndex - 1;
  const nextStopIndex = bus.stopIndex;
  
  const justLeftStop = route.stops[currentStopIndex];
  const nextStop = route.stops[nextStopIndex];

  return (
    <div className="relative">
      <div className="absolute left-8 w-1 bg-border h-full" />
      
      <div 
        className="absolute left-8 transform -translate-x-1/2 transition-transform duration-1000 ease-linear"
        style={{ top: `${busPosition}px`}}
      >
        <div className="p-1.5 bg-accent rounded-full shadow-lg">
          <BusIcon className="w-5 h-5 text-accent-foreground" />
        </div>
      </div>

      <div className="space-y-4">
        {route.stops.map((stop, index) => (
          <div key={stop.id} className="flex items-center gap-6 relative" style={{ minHeight: `${STOP_ITEM_HEIGHT}px` }}>
            <div className="relative z-10">
              <div className={cn(
                  "w-4 h-4 rounded-full", 
                  index < bus.stopIndex ? "bg-primary" : "bg-border",
                  index === bus.stopIndex -1 && "ring-4 ring-primary/50"
              )} />
            </div>
            <div className="flex-1 flex justify-between items-center">
              <div>
                <p className={cn(
                    "font-semibold",
                    index < bus.stopIndex ? "text-foreground" : "text-muted-foreground"
                )}>
                  {stop.name}
                </p>
                <p className={cn(
                  "text-sm",
                  index < bus.stopIndex ? "text-primary" : "text-muted-foreground"
                )}>
                  { index < bus.stopIndex ? 'Departed' : 'Scheduled' }
                </p>
              </div>
              <div className={cn(
                  "text-sm font-medium",
                  index < bus.stopIndex ? "text-foreground" : "text-muted-foreground"
              )}>
                 <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{stop.scheduledTime}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
       {justLeftStop && nextStop && (
         <Card className="mt-6 sticky bottom-4">
            <CardContent className="p-4">
                 <p className="text-center text-sm">
                    Just left <span className="font-bold">{justLeftStop.name}</span>. Next stop is <span className="font-bold">{nextStop.name}</span>.
                </p>
            </CardContent>
             <CardFooter className="p-2 bg-muted/50">
                <p className="text-xs text-muted-foreground text-center w-full">Updated just now</p>
            </CardFooter>
        </Card>
      )}
    </div>
  );
}
