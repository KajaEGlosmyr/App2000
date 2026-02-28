// seachbar er enda ikke kalr, er bugget ....

"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import "../../styles/mainPage.css";
import "./klubberUtenKlubb.css";
import BlogListe from "../../components/blogListe/page";
import Mellomrom from "../../components/mellomromComp/page";
import Footer from "../../components/footer/page";
import Link from 'next/link';

/*
AM
AI hjelp:  
*/


  /* BASE_URL PAKKE!

  const BASE_URL = process.env.DATABASE_URL; 

  const response = await axios.get(`${BASE_URL}/baner`);

  */

export default function KlubbBruker() {
    const [filter, setFilter] = useState('');
    const [klubber, setKlubber] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filteredKlubber, setFilteredKlubber] = useState([]);

    const BASE_URL = process.env.NEXT_PUBLIC_DATABASE_URL; 

    useEffect(() => {
        const fetchKlubber = async () => {
            try {
                const response = await axios.get(`${BASE_URL}/klubb`);
                const validKlubber = response.data.filter(klubb => klubb?.klubbNavn);
                setKlubber(validKlubber);
                setFilteredKlubber(validKlubber); // Initialize filtered list with all klubber
            } catch (error) {
                setError("Failed to load klubber");
                console.error("Error fetching klubber:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchKlubber();
    }, []);

    useEffect(() => {
        // Update filtered klubber whenever filter changes
        if (filter.trim() === '') {
            setFilteredKlubber(klubber);
        } else {
            const searchTerm = filter.toLowerCase();
            const filtered = klubber.filter(klubb => 
                klubb.klubbNavn.toLowerCase().includes(searchTerm)
            );
            setFilteredKlubber(filtered);
        }
    }, [filter, klubber]);

    if (loading) return <div>Loading klubber...</div>;
    if (error) return <div className="error">{error}</div>;
    if (klubber.length === 0) return <div>No klubber found</div>;

    return (
        <div>
            <Mellomrom />
            {/* SKlal impoementerer senere, men må finne ut av bug med søkingen først:
             <SokBar onSearch={setFilter} />
           
            */}
            <BlogListe filter={filter}>
                {filteredKlubber.map(klubb => (
                    <div key={klubb._id} className="klubb-item">
                        <Link href={`/klubber/klubberInformasjon?id=${klubb._id}`}>
                            {klubb.klubbNavn}
                        </Link>
                    </div>
                ))}
            </BlogListe>
            <Mellomrom />
            <Footer />
        </div>
    );
}