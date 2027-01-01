/** Shared by scheduling, rendering, activation and receipt handling. */
export const SIGNAL_TRAVEL_FRAMES=50;
export const PROJECTION_ASSEMBLY_FRAMES=66;
export const signalTravelFrames=(message:{travelFrames?:number})=>message.travelFrames??SIGNAL_TRAVEL_FRAMES;
