"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

/** Conditions for gsap.matchMedia(). Everything animated on scroll lives under one of these. */
export const MOTION = "(prefers-reduced-motion: no-preference)";
export const WIDE = "(min-width: 861px)";
export const FINE_POINTER = "(hover: hover) and (pointer: fine)";

export { gsap, ScrollTrigger, SplitText, useGSAP };
