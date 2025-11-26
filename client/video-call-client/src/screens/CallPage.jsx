import { useEffect, useRef, useState } from "react";
import io from "socket.io-client";

const socket = io("http://localhost:3000"); // your server URL

export default function CallPage({ room, email }) {
  const localVideoRef = useRef();
  const remoteVideoRef = useRef();
  const pcRef = useRef(); // RTCPeerConnection
  const [callStarted, setCallStarted] = useState(false);

  useEffect(() => {
    async function initCall() {
      pcRef.current = new RTCPeerConnection({
        iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
      });

      // Handle remote stream
      pcRef.current.ontrack = (event) => {
        remoteVideoRef.current.srcObject = event.streams[0];
      };

      // Get local media
      const localStream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      localVideoRef.current.srcObject = localStream;

      // Add tracks to peer connection
      localStream.getTracks().forEach((track) => {
        pcRef.current.addTrack(track, localStream);
      });

      // Handle ICE candidates
      pcRef.current.onicecandidate = (event) => {
        if (event.candidate) {
          socket.emit("webrtc:ice-candidate", {
            room,
            candidate: event.candidate,
          });
        }
      };

      // Join room
      socket.emit("room:join", { email, room });

      socket.on("room:ready", async () => {
        setCallStarted(true);

        // Create offer if first user
        const offer = await pcRef.current.createOffer();
        await pcRef.current.setLocalDescription(offer);
        socket.emit("webrtc:offer", { room, offer });
      });

      // Receive offer
      socket.on("webrtc:offer", async ({ offer }) => {
        await pcRef.current.setRemoteDescription(offer);
        const answer = await pcRef.current.createAnswer();
        await pcRef.current.setLocalDescription(answer);
        socket.emit("webrtc:answer", { room, answer });
      });

      // Receive answer
      socket.on("webrtc:answer", async ({ answer }) => {
        await pcRef.current.setRemoteDescription(answer);
      });

      // Receive ICE candidates
      socket.on("webrtc:ice-candidate", async ({ candidate }) => {
        try {
          await pcRef.current.addIceCandidate(candidate);
        } catch (err) {
          console.error("Error adding received ice candidate", err);
        }
      });
    }

    initCall();

    return () => {
      socket.disconnect();
      pcRef.current && pcRef.current.close();
    };
  }, []);

  return (
    <div className="flex flex-col items-center justify-center gap-4 p-4">
      <h1>{callStarted ? "Call Started..." : "Waiting for other user..."}</h1>
      <div className="flex gap-4">
        <video
          ref={localVideoRef}
          autoPlay
          playsInline
          muted
          className="w-64 h-48 bg-black"
        />
        <video
          ref={remoteVideoRef}
          autoPlay
          playsInline
          className="w-64 h-48 bg-black"
        />
      </div>
    </div>
  );
}
