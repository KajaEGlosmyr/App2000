'use client'

import { useState, createContext, useEffect } from "react";

export const BrukerContext = createContext();

export default function BrukerProvider({ children }) {
    const [bruker, setBruker] = useState(null);

    const loggetInn = (brukerData) => {
        setBruker({
            _id: brukerData._id,
            username: brukerData.username,
            firstName: brukerData.firstName,
            lastName: brukerData.lastName,
            valgtKlubb: brukerData.valgtKlubb,
            brukerType: brukerData.brukerType,
            adminRettigheter: brukerData.adminRettigheter,
            varslinger: brukerData?.varslinger || [],
            forrigeVarselid: brukerData?.forrigeVarselid || null,
            klubbid: brukerData?.valgtKlubb || null //bytt ut denna etterhvert satt til Bø Discgolf i klubb collection, bare for å ha noe
        });
    };

    useEffect(() => {
        console.log(bruker);
    })
    

    return (
        <BrukerContext.Provider value={{ bruker, setBruker, loggetInn }}>
            {children}
        </BrukerContext.Provider>
    );
}