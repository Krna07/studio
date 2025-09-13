export interface BusStop {
  id: string;
  name: string;
  position: { x: number; y: number }; // Using x/y for placeholder map
  scheduledTime: string; // e.g., "10:05 AM"
}

export interface Bus {
  id: string;
  name: string;
  capacity: number;
  passengers: number;
  position: { x: number; y: number };
  stopIndex: number; // index of the next stop in the route's stops array
  currentLocation: {
    latitude: number;
    longitude: number;
  };
}

export interface Route {
  id: string;
  name: string;
  stops: BusStop[];
  buses: Bus[];
}
