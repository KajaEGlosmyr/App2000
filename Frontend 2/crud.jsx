"use client";
import { useState, useEffect } from "react";
import axios from "axios";


export default function Home() {
  const [users, setUsers] = useState([]);
  const [username, setUsername] = useState("");  // Endret til username
  const [password, setPassword] = useState("");  // Endret til password
  const [editingUserId, setEditingUserId] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, []);
  
  const fetchUsers = async () => {
    try {
      const response = await axios.get("https://discgo2-ff5832728bc1.herokuapp.com/api/users");
      setUsers(response.data);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const addUser = async () => {
    try {
      const response = await axios.post("https://discgo2-ff5832728bc1.herokuapp.com/api/users", { username, password });
      setUsers([...users, response.data]);
      setUsername('');
      setPassword('');
    } catch (error) {
      console.error('Error adding user:', error);
    }
  };

  const deleteUser = async (id) => {
    try {
      await axios.delete(`https://discgo2-ff5832728bc1.herokuapp.com/api/users/${id}`);
      setUsers(users.filter((user) => user._id !== id));
    } catch (error) {
      console.error('Error deleting user:', error);
    }
  };

  const updateUser = async (id) => {
    try {
      const response = await axios.put(`https://discgo2-ff5832728bc1.herokuapp.com/api/users/${id}`, { username, password });
      setUsers(users.map((user) => (user._id === id ? response.data : user)));
      setEditingUserId(null);
      setUsername('');
      setPassword('');
    } catch (error) {
      console.error('Error updating user:', error);
    }
  };

  const startEditing = (user) => {
    setEditingUserId(user._id);
    setUsername(user.username);
    setPassword(user.password);
  };

  return (
    <div>
      <h1>CRUD App</h1>
      <input
        placeholder="Username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}  // Oppdatert til username
      />
      <input
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}  // Oppdatert til password
      />
      {editingUserId ? (
        <button onClick={() => updateUser(editingUserId)}>Update User</button>
      ) : (
        <button onClick={addUser}>Add User</button>
      )}

      <ul>
        {users.map((user) => (
          <li key={user._id}>
            {user.username} - {user.password}  {/* Oppdatert til username og password */}
            <button onClick={() => startEditing(user)}>Edit</button>
            <button onClick={() => deleteUser(user._id)}>Delete</button>
          </li>
        ))}
      </ul>
        //Her kan dere lege til knapper!!
        <button onClick={() => console.log("Andreas sin knapp!")}>Andreas</button>
        <button onClick={() => console.log("Simen sin knapp!")}>Andreas</button>
        <button onClick={() => console.log("Kaj sin knapp!")}>Kaj</button>
    </div>
  );
}
