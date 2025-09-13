'use client';

import { useState, useEffect, useRef } from 'react';
import type { Route, Bus as BusType, BusStop } from '@/lib/types';
import { Bus as BusIcon, MapPin, Plus, Minus, Route as RouteIcon } from 'lucide-react';
import { Button } from './ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';

interface BusMapProps {
  route: Route | null;
}

export function BusMap({ route }: BusMapProps) {
  const [simulatedBuses, setSimulatedBuses] = useState<BusType[]>(route?.buses || []);
  const animationFrameId = useRef<number>();

  useEffect(() => {
    setSimulatedBuses(route?.buses || []);
    
    if (!route) {
        if(animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
        return;
    };

    let lastUpdateTime = performance.now();

    const animate = (timestamp: number) => {
        const deltaTime = timestamp - lastUpdateTime;
        lastUpdateTime = timestamp;

        setSimulatedBuses(prevBuses => 
            prevBuses.map(bus => {
                if (!route.stops || route.stops.length === 0) return bus;

                let currentStopIndex = bus.stopIndex;
                if(currentStopIndex >= route.stops.length) currentStopIndex = 0;

                const nextStopIndex = currentStopIndex;
                const nextStop = route.stops[nextStopIndex];
                
                const lastStopIndex = (currentStopIndex - 1 + route.stops.length) % route.stops.length;
                const lastStop = route.stops[lastStopIndex];
                
                const dx = nextStop.position.x - bus.position.x;
                const dy = nextStop.position.y - bus.position.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < 0.5) {
                    return { ...bus, stopIndex: (nextStopIndex + 1) % route.stops.length, position: nextStop.position };
                }

                // Move towards next stop
                const speed = 0.01; // pixels per millisecond
                const moveDistance = speed * deltaTime;
                const newX = bus.position.x + (dx / distance) * moveDistance;
                const newY = bus.position.y + (dy / distance) * moveDistance;
                
                return { ...bus, position: { x: newX, y: newY } };
            })
        );
        animationFrameId.current = requestAnimationFrame(animate);
    };

    animationFrameId.current = requestAnimationFrame(animate);

    return () => {
        if(animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
    }
  }, [route]);

  return (
    <div className="w-full h-full bg-muted/30 relative overflow-hidden flex items-center justify-center">
        {!route && (
            <div className="text-center">
                <RouteIcon className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-2 text-sm font-medium text-muted-foreground">No Route Selected</h3>
                <p className="mt-1 text-sm text-muted-foreground">Select a route to view it on the map.</p>
            </div>
        )}
      <TooltipProvider>
        <div className="absolute w-[calc(100%-2rem)] h-[calc(100%-2rem)] bg-card rounded-xl shadow-inner border border-border/50">
          {route &&
            route.stops.map((stop, index) => {
              // Draw route path segments
              const nextStop = route.stops[(index + 1) % route.stops.length];
              const dx = nextStop.position.x - stop.position.x;
              const dy = nextStop.position.y - stop.position.y;
              const distance = Math.sqrt(dx * dx + dy * dy);
              const angle = Math.atan2(dy, dx) * (180 / Math.PI);

              return (
                  <div key={`path-${stop.id}`} 
                       className="absolute bg-primary/20 h-1 rounded-full"
                       style={{
                           left: `${stop.position.x}%`,
                           top: `${stop.position.y}%`,
                           width: `${distance}%`,
                           transform: `rotate(${angle}deg)`,
                           transformOrigin: 'left center'
                       }}
                  />
              );
            })}
          {route &&
            route.stops.map((stop) => (
              <Tooltip key={stop.id}>
                <TooltipTrigger asChild>
                  <div
                    className="absolute transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
                    style={{ left: `${stop.position.x}%`, top: `${stop.position.y}%` }}
                  >
                    <MapPin className="w-6 h-6 text-primary fill-primary/20" />
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{stop.name}</p>
                </TooltipContent>
              </Tooltip>
            ))}
          {simulatedBuses.map((bus) => (
            <Tooltip key={bus.id}>
              <TooltipTrigger asChild>
                <div
                  className="absolute transform -translate-x-1/2 -translate-y-1/2"
                  style={{ 
                      left: `${bus.position.x}%`, 
                      top: `${bus.position.y}%`,
                      transition: 'left 1s linear, top 1s linear'
                  }}
                >
                    <div className="relative">
                        <BusIcon className="w-8 h-8 text-accent-foreground fill-accent transition-transform duration-300 hover:scale-110" />
                        <span className="absolute -top-2 -right-2.5 text-xs font-bold bg-background text-foreground rounded-full px-1.5 py-0.5 border text-[10px]">{bus.name.split(' ')[1]}</span>
                    </div>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>{bus.name}</p>
                <p>{bus.passengers}/{bus.capacity} passengers</p>
              </TooltipContent>
            </Tooltip>
          ))}
          <div className="absolute bottom-4 right-4 flex flex-col space-y-2">
            <Button variant="outline" size="icon"><Plus className="w-4 h-4" /></Button>
            <Button variant="outline" size="icon"><Minus className="w-4 h-4" /></Button>
          </div>
          <div className="absolute top-4 left-4 bg-background/70 p-2 rounded-lg backdrop-blur-sm">
            <h4 className="font-bold text-sm">Map Legend</h4>
            <div className="flex items-center gap-2 text-xs mt-1"><MapPin className="w-4 h-4 text-primary fill-primary/20"/> Bus Stop</div>
            <div className="flex items-center gap-2 text-xs mt-1"><BusIcon className="w-4 h-4 text-accent"/> Active Bus</div>
          </div>
        </div>
      </TooltipProvider>
    </div>
  );
}
