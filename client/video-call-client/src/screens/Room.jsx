import React, { useEffect, useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import io from "socket.io-client";

const socket = io("http://localhost:3000");

export default function RoomPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [room, setRoom] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    socket.on("room:waiting", ({ message }) => {
      setStatus(message);
    });

    socket.on("room:ready", ({ message }) => {
      setStatus(message);

      setTimeout(() => {
        navigate("/call");
      }, 1000);
    });

    return () => {
      socket.off("room:waiting");
      socket.off("room:ready");
    };
  }, []);

  const joinRoom = useCallback(() => {
    if (!email || !room) return alert("Enter email & room!");

    socket.emit("room:join", { email, room });
    setStatus("Joining room...");
  }, [email, room]);

  return (
    <div style={{ padding: "50px" }}>
      <h1>Room Join</h1>

      <input
        placeholder="Enter Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        style={{ padding: 10, margin: 5 }}
      />

      <input
        placeholder="Enter Room ID"
        value={room}
        onChange={(e) => setRoom(e.target.value)}
        style={{ padding: 10, margin: 5 }}
      />

      <button onClick={joinRoom} style={{ padding: "10px 20px", marginTop: 10 }}>
        Join Room
      </button>

      <h3 style={{ marginTop: 20 }}>{status}</h3>
    </div>
  );
}
