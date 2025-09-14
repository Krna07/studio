export interface BusStop {
  id: string;
  name: string;
  position: { x: number; y: number }; // Using x/y for placeholder map
  scheduledArrivalTime: string; // e.g., "10:05 AM"
  scheduledDepartureTime: string; // e.g., "10:06 AM"
  actualArrivalTime?: string;
  actualDepartureTime?: string;
  distanceFromStart?: number; // in kilometers
}

export interface Bus {
  id: string;
  name: string;
  capacity: number;
  passengers: number;
  position: { x: number; y: number };
  stopIndex: number; // index of the next stop in the route's stops array
  lastStopId: string; // id of the last stop the bus was at
  currentLocation: {
    latitude: number;
    longitude: number;
  };
  journeyProgress?: number;
}

export interface Route {
  id: string;
  name: string;
  from: string;
  to: string;
  stops: BusStop[];
  buses: Bus[];
}
