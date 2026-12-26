import { useEffect, useRef, useState } from "react";
import { toWav } from "./mediaFiles";

const MAX_SECONDS = 120;

/** Records from the microphone until `stop`, or for two minutes, and hands over a WAV file. */
export const useVoiceRecorder = (onDone: (voice: Blob) => void, onError: (message: string) => void) => {
  const [seconds, setSeconds] = useState<number | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const cancelled = useRef(false);

  const stop = () => {
    if (recorder.current?.state === "recording") recorder.current.stop();
  };
  const cancel = () => {
    cancelled.current = true;
    stop();
  };

  const start = async () => {
    try {
      cancelled.current = false;
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // The conversation was closed while the browser asked for permission.
      if (cancelled.current) return stream.getTracks().forEach((track) => track.stop());
      const parts: Blob[] = [];
      const recording = new MediaRecorder(stream);
      recorder.current = recording;
      recording.ondataavailable = (event) => parts.push(event.data);
      recording.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        setSeconds(null);
        if (cancelled.current) return;
        toWav(new Blob(parts, { type: recording.mimeType })).then(onDone, () => onError("The recording could not be used. Try again."));
      };
      recording.start();
      setSeconds(0);
    } catch {
      onError("The microphone is not available. Allow it in the browser and try again.");
    }
  };

  const recording = seconds !== null;
  useEffect(() => {
    if (!recording) return;
    const startedAt = Date.now();
    const timer = setInterval(() => {
      const passed = Math.floor((Date.now() - startedAt) / 1000);
      setSeconds(passed);
      if (passed >= MAX_SECONDS) stop();
    }, 500);
    return () => clearInterval(timer);
  }, [recording]);
  useEffect(
    () => () => {
      cancelled.current = true;
      if (recorder.current?.state === "recording") recorder.current.stop();
    },
    [],
  );

  return { seconds, start, stop, cancel };
};
