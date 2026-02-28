'use client';
import React, { useState } from 'react';
import './sokBar.css';
// v5 AM søkerbar komponent!
// v5 AM har en label og en input som tar inn en verdi og en funksjon som endrer verdien
const SokBar = ({ onSearch }) =>{
    const [searchTerm, setSearchTerm] = useState('');

    const handleChange = (e) => {
        const value = e.target.value;
        setSearchTerm(e.target.value);
        // v5 AM Kaller kun på hvis onSearch er satt!
        if(onSearch){
            onSearch(value);
        }
    };


    return(
        <div className="sokBar">
            <label htmlFor="search-input">Søk:</label>
            <input 
                type="text"
                placeholder="......." 
                value={searchTerm}
                onChange={handleChange}
            />
        </div>
    );
}
export default SokBar;