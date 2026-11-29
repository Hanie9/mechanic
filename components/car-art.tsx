"use client";

import { carPhoto } from "@/lib/car-photos";

const EMPTY_BAY = "/art/empty-bay.jpg";

export function CarArt({ model, hero = false }: { model: string; hero?: boolean }) {
  const photo = carPhoto(model);
  return (
    <img
      className={hero ? "car-photo hero-car" : "car-photo"}
      src={photo ?? EMPTY_BAY}
      alt={photo ? `عکس ${model}` : "کارگاه، پیش از ثبت خودرو"}
      style={{ position: "relative", zIndex: 2, width: "100%", aspectRatio: hero ? "16 / 10" : "16 / 9", objectFit: "cover", objectPosition: hero ? "center" : "center 42%", display: "block" }}
    />
  );
}
