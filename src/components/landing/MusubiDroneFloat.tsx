"use client";

export interface MusubiDroneFloatProps {
  onOpenAuth: () => void;
}

export default function MusubiDroneFloat({ onOpenAuth }: MusubiDroneFloatProps) {
  return (
    <button
      type="button"
      className="ms-drone-companion"
      onClick={onOpenAuth}
      title="Jack in to Musubi Mesh"
      aria-label="Open Musubi sign-in gate"
    >
      <img
        src="/assets/musubi/musubi-drone.svg"
        alt=""
        width={78}
        height={78}
        loading="lazy"
        decoding="async"
      />
    </button>
  );
}
