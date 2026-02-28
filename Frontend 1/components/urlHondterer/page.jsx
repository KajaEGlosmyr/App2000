'use client';
/*
// components/urlHondterer/page.js (eller kall den useKlubbId.js)
AM Komponenten som håndterer URL-parametere og gir tilgang til klubb-ID-en.
AI hjelp: Hentet eksempelkode for å håndtere URL-parametere og bruke useEffect for å oppdatere state.
Denne ble opretet etter at Heroku ikke tolererer setParams(URL SearchParams) i useEffect.
*/
import { useEffect, useState } from "react";

export function useKlubbId() {
  const [klubbId, setKlubbId] = useState(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const id = params.get("id");
      if (id) setKlubbId(id);
    }
  }, []);

  return klubbId;
}