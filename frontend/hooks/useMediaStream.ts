"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface UseMediaStreamOptions {
  video?: boolean | MediaTrackConstraints;
  audio?: boolean | MediaTrackConstraints;
}

/**
 * Acquires and holds user media (camera + mic) in refs so the stream
 * persists across re-renders. Mic stays active. Prepared for WebRTC:
 * localStreamRef can be passed to RTCPeerConnection.addTrack() when signaling is added.
 */
export function useMediaStream(options: UseMediaStreamOptions = {}) {
  const { video = true, audio = true } = options;

  const localStreamRef = useRef<MediaStream | null>(null);
  const videoElRef = useRef<HTMLVideoElement | null>(null);
  /** Reserved for future WebRTC peer connection; do not use for signaling yet. */
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);

  const assignStreamToVideo = useCallback(() => {
    if (videoElRef.current && localStreamRef.current) {
      videoElRef.current.srcObject = localStreamRef.current;
    }
  }, []);

  useEffect(() => {
    let stream: MediaStream | null = null;

    async function startMedia() {
      try {
        setError(null);
        stream = await navigator.mediaDevices.getUserMedia({
          video: typeof video === "boolean" ? video : { ...video },
          audio: typeof audio === "boolean" ? audio : { ...audio },
        });

        localStreamRef.current = stream;
        if (videoElRef.current) {
          videoElRef.current.srcObject = stream;
        }
        setIsReady(true);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Could not access camera or microphone";
        setError(message);
        setIsReady(false);
      }
    }

    startMedia();

    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
      localStreamRef.current = null;
      if (videoElRef.current) {
        videoElRef.current.srcObject = null;
      }
      setIsReady(false);
    };
  }, []);

  /** Callback ref for the video element: attaches the stream when element mounts or stream is ready. */
  const setVideoRef = useCallback(
    (el: HTMLVideoElement | null) => {
      videoElRef.current = el;
      if (el && localStreamRef.current) {
        el.srcObject = localStreamRef.current;
      }
    },
    []
  );

  return {
    localStreamRef,
    videoRef: setVideoRef,
    peerConnectionRef,
    error,
    isReady,
  };
}
