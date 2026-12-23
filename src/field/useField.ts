"use client";

import { useSyncExternalStore } from "react";
import { field } from "./controller";

export const useActiveForm = () => useSyncExternalStore(field.subscribe, field.active, () => 0);
export const useFieldPaused = () => useSyncExternalStore(field.subscribe, field.paused, () => false);
