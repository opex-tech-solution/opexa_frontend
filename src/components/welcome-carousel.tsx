"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const slides = [
  {
    src: "/images/illustration-what-you-know.png",
    title: "What you really know",
    text: "Find out what you can actually do, block by block.",
  },
  {
    src: "/images/illustration-whats-holding-you-back.png",
    title: "What’s holding you back",
    text: "Spot the exact piece that’s tripping you up, and fix it.",
  },
  {
    src: "/images/illustration-growing-your-skills.png",
    title: "Growing your skills",
    text: "Watch your blocks lock in as you improve.",
  },
];

export function WelcomeCarousel() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setIndex((i) => (i + 1) % slides.length), 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="welcome-carousel">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="carousel-ellipse" src="/images/ellipse.svg" alt="" aria-hidden="true" />
      {slides.map((slide, i) => (
        <div key={slide.src} className={`carousel-slide${i === index ? " active" : ""}`} aria-hidden={i !== index}>
          <div className="carousel-illustration">
            <Image src={slide.src} alt={slide.title} fill sizes="(max-width:650px) 100vw, 420px" priority={i === 0} />
          </div>
          <div className="carousel-caption">
            <b>{slide.title}</b>
            <p>{slide.text}</p>
          </div>
        </div>
      ))}
      <div className="carousel-dots">
        {slides.map((_, i) => (
          <i key={i} className={i === index ? "on" : ""} />
        ))}
      </div>
      <div className="carousel-sticker">No grades. No rankings.</div>
    </div>
  );
}
