'use client';

// KG
import { useState, useEffect, useContext } from 'react';
import { useRouter } from 'next/navigation';
import axios from "axios";
import "../../styles/mainPage.css";
import "./redigerProfil.css";
import "../../components/header/header.css"; 
import { BrukerContext } from '@/app/context/BrukerProvider';

  /* Her får man først opp profilen i tekstfeltene og med å bytte ut 
     teksten bytter man ut verdiene i databasen.
     Det er også mulig å slette bruker og endre passord.
     man vil ikke kunne se passordet. Man kan også slette hele brukeren */

const RedigerProfil = () => {
  const [username, setUsername] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();
   
  const context = useContext(BrukerContext);
  // linja under AI
  const userId = context?.bruker?._id;
  const BASE_URL = process.env.NEXT_PUBLIC_DATABASE_URL;

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await axios.get(`${BASE_URL}/users/${userId}`);
        setUsername(response.data.username);
        setPassword(response.data.password);
        setFirstName(response.data.firstName);
        setLastName(response.data.lastName);
      } catch (error) {
        console.error("Error prøv senere:", error);
      }
    };
    fetchUser();
  }, [userId]);
  
  const handleSubmit = async (e) => {
    e.preventDefault();
  
    try {
      
      const response = await axios.put(
        `${BASE_URL}/users/putUser/${userId}`, 
        {
          username,
          firstName,
          lastName
        }
      );
      router.push(`/profil/SeProfil`);
    } catch (error) {};
  }

  const handlePassword = async (e) => {
    e.preventDefault();
  
    try {
      
      const response = await axios.put(
        `${BASE_URL}/users/putPassord/${userId}`, 
        {
            password
        }
      );
      router.push(`/profil/SeProfil`);
    } catch (error) {};
  }

  const deleteUser = async (e) => {
    e.preventDefault();
  
    try {
      const response = await axios.delete(
        `${BASE_URL}/users/delete/${userId}`
      );
      console.log('User deleted successfully:', response.data);
      router.push(`/profil/Login`);
    } catch (error) {
      console.error('Error deleting user:', error.response?.data?.message || error.message);
    }
  };

  return (
    <> 
      {context?.bruker?._id != null && <div>
        <div className="container">
      <div className="bloggListe2">
        <form className="profile-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="username">Brukernavn</label>
            <input
              type="text"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="firstName">Fornavn</label>
            <input
              type="text"
              id="firstName"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="lastName">Etternavn</label>
            <input
              type="text"
              id="lastName"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              required
            />
          </div> 
          <button type="submit" className="clean-button">Updater Profil</button>
        </form>
      </div>
      <div className="bloggListe2">
      <form className="profile-form" onSubmit={handlePassword}> 
      <div className="form-group">
            <label htmlFor="password">Passord</label>
            <input
              type="password"
              id="password"
              onChange={(e) => setPassword(e.target.value)}
              required
            /> </div>
            <button type="submit" className="clean-button">Updater Passord</button>
           
      </form>
      </div>
      <div className="bloggListe2">
      <form className="profile-form" onSubmit={deleteUser}>
         <button className="clean-button">Slett bruker</button>
         </form>
      </div>
      </div>
      </div>}
      {context?.bruker?._id == null && <div>
                <h1>Ikke tilgjengelig uten å ha logget inn</h1>
            </div>}
    </>
  );
};

export default RedigerProfil;

// ekstra
/* <div className="form-group">
            <label htmlFor="profilePicture">Profile Picture</label>
            <input
              type="file"
              id="profilePicture"
              onChange={handleProfilePictureChange}
            /> 
            </div> */