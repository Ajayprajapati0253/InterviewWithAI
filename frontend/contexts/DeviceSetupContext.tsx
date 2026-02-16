"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from "react";

interface DeviceSetupState {
  cameraId: string | null;
  microphoneId: string | null;
}

interface DeviceSetupContextValue extends DeviceSetupState {
  setCameraId: (id: string | null) => void;
  setMicrophoneId: (id: string | null) => void;
  setDevices: (cam: string | null, mic: string | null) => void;
}

const DeviceSetupContext = createContext<DeviceSetupContextValue | null>(null);

export function DeviceSetupProvider({ children }: { children: ReactNode }) {
  const [cameraId, setCameraIdState] = useState<string | null>(null);
  const [microphoneId, setMicrophoneIdState] = useState<string | null>(null);

  const setCameraId = useCallback((id: string | null) => {
    setCameraIdState(id);
  }, []);

  const setMicrophoneId = useCallback((id: string | null) => {
    setMicrophoneIdState(id);
  }, []);

  const setDevices = useCallback((cam: string | null, mic: string | null) => {
    setCameraIdState(cam);
    setMicrophoneIdState(mic);
  }, []);

  const value: DeviceSetupContextValue = {
    cameraId,
    microphoneId,
    setCameraId,
    setMicrophoneId,
    setDevices,
  };

  return (
    <DeviceSetupContext.Provider value={value}>
      {children}
    </DeviceSetupContext.Provider>
  );
}

export function useDeviceSetup() {
  const ctx = useContext(DeviceSetupContext);
  if (!ctx) {
    throw new Error("useDeviceSetup must be used within DeviceSetupProvider");
  }
  return ctx;
}
