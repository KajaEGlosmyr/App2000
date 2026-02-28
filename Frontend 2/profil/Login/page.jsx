'use client';

//KG
import { useState, useContext } from "react";
import axios from "axios";
import "../../styles/mainPage.css";
import "./LagProfil.css";
import "../../components/header/header.css";
import { useRouter } from 'next/navigation';
import { BrukerContext } from '@/app/context/BrukerProvider';
import Link from 'next/link';

/* Ved bruk av tekstfeltene så skjekker tjener delen
 om passord og brukernavn stemmer med databasen */
const Login = () => {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const { loggetInn } = useContext(BrukerContext);
    const router = useRouter();

    const BASE_URL = process.env.NEXT_PUBLIC_DATABASE_URL;

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);

        if (!username || !password) {
            alert("Vennligst fyll ut både brukernavn og passord");
            setLoading(false);
            return;
        }

        try {
            const response = await axios.post(`${BASE_URL}/users/login`, {
                username,
                password
            });
            
            if (response.status === 200) {
                loggetInn(response.data);
                router.push('/profil/SeProfil');
            }
        } catch (error) {
            console.error('Innloggingsfeil:', error);
            alert(error.response?.data?.message || "Feil brukernavn eller passord");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="content-container">
            <form onSubmit={handleLogin}>
                <div className="form-group">
                    <label htmlFor="username">Brukernavn</label>
                    <input
                        type="text"
                        id="username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                        disabled={loading}
                    />
                </div>
                <div className="form-group">
                    <label htmlFor="password">Passord</label>
                    <input
                        type="password"
                        id="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        disabled={loading}
                    />
                </div>
                <button 
                    type="submit" 
                    className="clean-button"
                    disabled={loading}
                >
                    {loading ? "Logger inn..." : "Logg inn"}
                </button>
                <br />  
               
            </form>
        </div>
    );
};

export default Login;