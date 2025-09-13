import type { Route } from './types';

export const routes: Route[] = [
  {
    id: 'route-1',
    name: 'Downtown Circular',
    from: 'Guntur',
    to: 'Tenali',
    stops: [
      { id: 'stop-1-1', name: 'Central Station', position: { x: 10, y: 15 }, scheduledTime: '10:00 AM' },
      { id: 'stop-1-2', name: 'City Hall', position: { x: 30, y: 50 }, scheduledTime: '10:10 AM' },
      { id: 'stop-1-3', name: 'Grand Library', position: { x: 60, y: 70 }, scheduledTime: '10:20 AM' },
      { id: 'stop-1-4', name: 'Arts Museum', position: { x: 80, y: 40 }, scheduledTime: '10:30 AM' },
      { id: 'stop-1-5', name: 'Market Square', position: { x: 50, y: 10 }, scheduledTime: '10:40 AM' },
      { id: 'stop-1-6', name: 'Central Station', position: { x: 10, y: 15 }, scheduledTime: '10:50 AM' },
    ],
    buses: [
      { 
        id: 'bus-101', 
        name: 'Bus 101', 
        capacity: 50, 
        passengers: 25, 
        position: { x: 20, y: 32.5 }, 
        stopIndex: 1,
        lastStopId: 'stop-1-1',
        currentLocation: { latitude: 34.0522, longitude: -118.2437 },
      },
      { 
        id: 'bus-102', 
        name: 'Bus 102', 
        capacity: 50, 
        passengers: 40, 
        position: { x: 70, y: 55 }, 
        stopIndex: 3,
        lastStopId: 'stop-1-3',
        currentLocation: { latitude: 34.0530, longitude: -118.2445 },
      },
    ],
  },
  {
    id: 'route-2',
    name: 'University Line',
    from: 'Guntur',
    to: 'Tenali',
    stops: [
      { id: 'stop-2-1', name: 'University Campus', position: { x: 20, y: 80 }, scheduledTime: '08:00 AM' },
      { id: 'stop-2-2', name: 'Student Dorms', position: { x: 40, y: 85 }, scheduledTime: '08:05 AM' },
      { id: 'stop-2-3', name: 'Science Park', position: { x: 65, y: 65 }, scheduledTime: '08:15 AM' },
      { id: 'stop-2-4', name: 'Downtown Mall', position: { x: 85, y: 20 }, scheduledTime: '08:30 AM' },
      { id: 'stop-2-5', name: 'Central Station', position: { x: 10, y: 15 }, scheduledTime: '08:45 AM' },
    ],
    buses: [
      { 
        id: 'bus-201', 
        name: 'Bus 201', 
        capacity: 60, 
        passengers: 55, 
        position: { x: 30, y: 82.5 }, 
        stopIndex: 1,
        lastStopId: 'stop-2-1',
        currentLocation: { latitude: 34.0540, longitude: -118.2450 },
      },
    ],
  },
  {
    id: 'route-3',
    name: 'Airport Express',
    from: 'Tenali',
    to: 'Guntur',
    stops: [
        { id: 'stop-3-1', name: 'International Airport', position: { x: 90, y: 90 }, scheduledTime: '12:00 PM' },
        { id: 'stop-3-2', name: 'Convention Center', position: { x: 50, y: 50 }, scheduledTime: '12:20 PM' },
        { id: 'stop-3-3', name: 'Central Station', position: { x: 10, y: 15 }, scheduledTime: '12:35 PM' },
    ],
    buses: [
        { 
            id: 'bus-301', 
            name: 'Bus 301', 
            capacity: 75, 
            passengers: 30, 
            position: { x: 70, y: 70 }, 
            stopIndex: 1,
            lastStopId: 'stop-3-1',
            currentLocation: { latitude: 34.0550, longitude: -118.2460 },
        },
    ],
  }
];
