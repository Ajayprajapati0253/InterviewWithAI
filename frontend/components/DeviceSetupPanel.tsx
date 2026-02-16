"use client";

import {
  useState,
  useEffect,
  useRef,
  useCallback,
} from "react";
import { useRouter } from "next/navigation";
import { useDeviceSetup } from "@/contexts/DeviceSetupContext";

interface MediaDeviceInfo {
  deviceId: string;
  label: string;
  kind: "videoinput" | "audioinput";
}

function useMediaDevices() {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameras, setCameras] = useState<MediaDeviceInfo[]>([]);
  const [microphones, setMicrophones] = useState<MediaDeviceInfo[]>([]);
  const [permissionState, setPermissionState] = useState<{
    camera: boolean;
    microphone: boolean;
  }>({ camera: false, microphone: false });
  const [error, setError] = useState<string | null>(null);

  const requestPermissions = useCallback(
    async (cameraId?: string, microphoneId?: string) => {
      setError(null);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      try {
        const constraints: MediaStreamConstraints = {
          video: cameraId ? { deviceId: { exact: cameraId } } : true,
          audio: microphoneId ? { deviceId: { exact: microphoneId } } : true,
        };
        const newStream = await navigator.mediaDevices.getUserMedia(constraints);
        streamRef.current = newStream;
        setStream(newStream);
        setPermissionState({
          camera: newStream.getVideoTracks().length > 0,
          microphone: newStream.getAudioTracks().length > 0,
        });

        const devices = await navigator.mediaDevices.enumerateDevices();
        const videoInputs = devices
          .filter((d) => d.kind === "videoinput")
          .map((d) => ({ deviceId: d.deviceId, label: d.label || `Camera ${d.deviceId.slice(0, 8)}`, kind: "videoinput" as const }));
        const audioInputs = devices
          .filter((d) => d.kind === "audioinput")
          .map((d) => ({ deviceId: d.deviceId, label: d.label || `Microphone ${d.deviceId.slice(0, 8)}`, kind: "audioinput" as const }));
        setCameras(videoInputs);
        setMicrophones(audioInputs);
        return newStream;
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to access devices";
        setError(message);
        setStream(null);
        setPermissionState({ camera: false, microphone: false });
        return null;
      }
    },
    []
  );

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      setStream(null);
    }
  }, []);

  return {
    stream,
    cameras,
    microphones,
    permissionState,
    error,
    requestPermissions,
    stopStream,
  };
}

function useMicrophoneLevel(stream: MediaStream | null) {
  const [level, setLevel] = useState(0);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationRef = useRef<number>(0);

  useEffect(() => {
    if (!stream || stream.getAudioTracks().length === 0) {
      setLevel(0);
      return;
    }
    const audioContext = new AudioContext();
    const source = audioContext.createMediaStreamSource(stream);
    const analyser = audioContext.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.8;
    source.connect(analyser);
    analyserRef.current = analyser;

    const dataArray = new Uint8Array(analyser.frequencyBinCount);

    const tick = () => {
      if (!analyserRef.current) return;
      analyserRef.current.getByteFrequencyData(dataArray);
      const sum = dataArray.reduce((a, b) => a + b, 0);
      const average = sum / dataArray.length;
      setLevel(Math.min(100, (average / 255) * 150));
      animationRef.current = requestAnimationFrame(tick);
    };
    animationRef.current = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animationRef.current);
      source.disconnect();
      audioContext.close();
      analyserRef.current = null;
    };
  }, [stream]);

  return level;
}

export default function DeviceSetupPanel() {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const {
    stream,
    cameras,
    microphones,
    permissionState,
    error,
    requestPermissions,
    stopStream,
  } = useMediaDevices();

  const [selectedCameraId, setSelectedCameraId] = useState<string>("");
  const [selectedMicrophoneId, setSelectedMicrophoneId] = useState<string>("");
  const { setDevices } = useDeviceSetup();

  const micLevel = useMicrophoneLevel(stream);

  useEffect(() => {
    requestPermissions();
    return () => stopStream();
  }, [requestPermissions, stopStream]);

  useEffect(() => {
    if (!stream || !videoRef.current) return;
    videoRef.current.srcObject = stream;
  }, [stream]);

  useEffect(() => {
    if (cameras.length > 0 && !selectedCameraId) {
      setSelectedCameraId(cameras[0].deviceId);
    }
  }, [cameras, selectedCameraId]);

  useEffect(() => {
    if (microphones.length > 0 && !selectedMicrophoneId) {
      setSelectedMicrophoneId(microphones[0].deviceId);
    }
  }, [microphones, selectedMicrophoneId]);

  const handleCameraChange = (deviceId: string) => {
    setSelectedCameraId(deviceId);
    requestPermissions(deviceId || undefined, selectedMicrophoneId || undefined);
  };

  const handleMicrophoneChange = (deviceId: string) => {
    setSelectedMicrophoneId(deviceId);
    requestPermissions(selectedCameraId || undefined, deviceId || undefined);
  };

  const canContinue =
    permissionState.camera && permissionState.microphone && selectedCameraId && selectedMicrophoneId;

  const handleContinue = () => {
    setDevices(selectedCameraId, selectedMicrophoneId);
    router.push("/");
  };

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-red-700 text-sm">
          {error}
        </div>
      )}

      <div className="relative aspect-video max-w-lg mx-auto rounded-xl overflow-hidden bg-slate-900 border border-slate-200">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover"
        />
        {!permissionState.camera && !error && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-800 text-slate-400">
            Requesting camera…
          </div>
        )}
      </div>

      <div className="space-y-2">
        <span className="text-sm font-medium text-slate-700">Microphone activity</span>
        <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all duration-75"
            style={{ width: `${micLevel}%` }}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="camera-select"
            className="block text-sm font-medium text-slate-700 mb-1.5"
          >
            Camera
          </label>
          <select
            id="camera-select"
            value={selectedCameraId}
            onChange={(e) => handleCameraChange(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:border-transparent"
          >
            {cameras.map((cam) => (
              <option key={cam.deviceId} value={cam.deviceId}>
                {cam.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label
            htmlFor="mic-select"
            className="block text-sm font-medium text-slate-700 mb-1.5"
          >
            Microphone
          </label>
          <select
            id="mic-select"
            value={selectedMicrophoneId}
            onChange={(e) => handleMicrophoneChange(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:border-transparent"
          >
            {microphones.map((mic) => (
              <option key={mic.deviceId} value={mic.deviceId}>
                {mic.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <button
        type="button"
        onClick={handleContinue}
        disabled={!canContinue}
        className="w-full py-3 px-4 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed bg-slate-800 text-white hover:bg-slate-700 disabled:hover:bg-slate-800"
      >
        Continue
      </button>
    </div>
  );
}
