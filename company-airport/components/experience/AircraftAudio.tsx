'use client';

import { useEffect, useRef } from 'react';

import { createAircraftSoundController, type AircraftSoundController } from '@/lib/audio/aircraftAudio';
import { SceneStep, useAppStore } from '@/store';

// The aircraft's engine sound, driven purely off the delivery run's own FSM state — the
// same discrete `aircraftInstances[].state` ExplodedAircraft writes and DeliveryRecorder
// already watches for its own edge (the write to 'atDestination'). No timer and no random
// choice: this component only ever reacts to a state it did not create.
//
// Headless — like StoryDirector, it renders nothing and touches no Object3D or DOM; the
// controller owns the audio graph.
export function AircraftAudio() {
  const sceneStep = useAppStore((state) => state.sceneStep);
  const selectedFlightId = useAppStore((state) => state.selectedFlightId);
  // The raw store field, not a derived array — see the store's own selector rule.
  const aircraftInstances = useAppStore((state) => state.aircraftInstances);

  // Created in an effect, not in useState's initializer: the controller fetches, decodes and
  // opens an audio device, none of which belongs in render (which also runs on the server).
  // It also makes React StrictMode's dev-only mount -> unmount -> mount honest — each mount
  // gets its own controller and the unmount destroys only its own, rather than the cleanup
  // gutting a controller a later render still holds.
  const controllerRef = useRef<AircraftSoundController | null>(null);
  useEffect(() => {
    const controller = createAircraftSoundController();
    controllerRef.current = controller;
    return () => {
      controller.destroy();
      if (controllerRef.current === controller) controllerRef.current = null;
    };
  }, []);

  // Only the delivery run being flown right now (step 9) has anything to sound out — the
  // instanced portfolio fleet is a management view, not a cockpit.
  const departureState =
    sceneStep === SceneStep.TakeoffDestination && selectedFlightId
      ? (aircraftInstances.find((instance) => instance.flightId === selectedFlightId)?.state ?? null)
      : null;

  useEffect(() => {
    controllerRef.current?.setState(departureState);
  }, [departureState]);

  return null;
}
