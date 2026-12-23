"use client";

import { useSyncExternalStore } from "react";

/** Open case studies live in the address (#case-atlas-radio), so they can be shared and Back closes them. */
const PREFIX = "#case-";
const CHANGE = "caseroute";
let openedHere = false;

function subscribe(listener: () => void) {
  window.addEventListener("popstate", listener);
  window.addEventListener("hashchange", listener);
  window.addEventListener(CHANGE, listener);
  return () => {
    window.removeEventListener("popstate", listener);
    window.removeEventListener("hashchange", listener);
    window.removeEventListener(CHANGE, listener);
  };
}

const read = () => (window.location.hash.startsWith(PREFIX) ? window.location.hash.slice(PREFIX.length) : null);

export const useOpenCase = () => useSyncExternalStore(subscribe, read, () => null);

export function openCase(slug: string) {
  const url = `${PREFIX}${slug}`;
  // Moving from one case study to the next replaces the entry, so Back still returns to the page.
  if (read()) history.replaceState(null, "", url);
  else {
    history.pushState(null, "", url);
    openedHere = true;
  }
  window.dispatchEvent(new Event(CHANGE));
}

export function closeCase() {
  if (openedHere) {
    openedHere = false;
    history.back();
  } else {
    history.replaceState(null, "", window.location.pathname + window.location.search);
    window.dispatchEvent(new Event(CHANGE));
  }
}
