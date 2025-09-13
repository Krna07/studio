'use client';

import { useState, useEffect, useRef } from 'react';
import { Header } from '@/components/header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Power, MapPin, AlertTriangle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function DriverPage() {
  const [isTracking, setIsTracking] = useState(false);
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const watchId = useRef<number | null>(null);

  const startTracking = () => {
    if (navigator.geolocation) {
      setError(null);
      watchId.current = navigator.geolocation.watchPosition(
        (position) => {
          setLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
          setError(null);
        },
        (err) => {
          setError(`Error: ${err.message}`);
          setIsTracking(false);
        },
        {
          enableHighAccuracy: true,
          timeout: 5000,
          maximumAge: 0,
        }
      );
      setIsTracking(true);
    } else {
      setError('Geolocation is not supported by this browser.');
    }
  };

  const stopTracking = () => {
    if (watchId.current !== null) {
      navigator.geolocation.clearWatch(watchId.current);
      watchId.current = null;
    }
    setIsTracking(false);
  };

  useEffect(() => {
    return () => {
      // Cleanup on component unmount
      if (watchId.current !== null) {
        navigator.geolocation.clearWatch(watchId.current);
      }
    };
  }, []);

  const handleToggleTracking = () => {
    if (isTracking) {
      stopTracking();
    } else {
      startTracking();
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-grow flex items-center justify-center p-4">
        <Card className="w-full max-w-md shadow-lg">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="p-3 bg-primary/10 rounded-full">
                <Power className="w-8 h-8 text-primary" />
              </div>
            </div>
            <CardTitle className="text-2xl font-bold">Driver Mode</CardTitle>
            <CardDescription>Toggle your location tracking status.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center space-y-6">
            <div className="flex items-center space-x-2">
              <span className="text-muted-foreground">Status:</span>
              <Badge variant={isTracking ? 'default' : 'secondary'} className={isTracking ? 'bg-green-500' : ''}>
                {isTracking ? 'Tracking Active' : 'Inactive'}
              </Badge>
            </div>
            <Button
              size="lg"
              className={`w-full text-lg py-6 ${
                isTracking
                  ? 'bg-destructive hover:bg-destructive/90'
                  : 'bg-primary hover:bg-primary/90'
              }`}
              onClick={handleToggleTracking}
            >
              {isTracking ? 'Stop Tracking' : 'Start Tracking'}
            </Button>
            
            <div className="w-full p-4 border rounded-lg bg-muted/50 min-h-[80px]">
              {isTracking && location ? (
                <div className="flex items-center space-x-3">
                  <MapPin className="w-5 h-5 text-accent" />
                  <div>
                    <p className="font-semibold text-foreground">Current Location:</p>
                    <p className="text-sm text-muted-foreground">
                      Lat: {location.latitude.toFixed(6)}, Lon: {location.longitude.toFixed(6)}
                    </p>
                  </div>
                </div>
              ) : error ? (
                <div className="flex items-center space-x-3 text-destructive">
                   <AlertTriangle className="w-5 h-5" />
                   <p className="text-sm font-medium">{error}</p>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center">
                  {isTracking ? "Acquiring location..." : "Start tracking to see your location."}
                </p>
              )}
            </div>
            
            <p className="text-xs text-center text-muted-foreground px-4">
              By starting tracking, you agree to share your location for bus tracking purposes. This requires location permissions from your browser.
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
