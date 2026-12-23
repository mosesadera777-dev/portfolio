import type { HTMLAttributes } from "react";

/** React renders MathML but its type definitions leave these elements out. */
type MathMLAttributes = HTMLAttributes<MathMLElement> & { display?: "block" | "inline"; largeop?: "true"; stretchy?: "false"; width?: string };

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      math: MathMLAttributes;
      mrow: MathMLAttributes;
      msubsup: MathMLAttributes;
      mi: MathMLAttributes;
      mo: MathMLAttributes;
      mspace: MathMLAttributes;
    }
  }
}
