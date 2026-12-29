"use client";
import dynamic from "next/dynamic";
// Leaflet needs `window`, so it never renders on the server.
export const Map = dynamic(() => import("./leaflet-map"), { ssr: false, loading: () => <div className="h-full w-full animate-pulse bg-slate-200" /> });
