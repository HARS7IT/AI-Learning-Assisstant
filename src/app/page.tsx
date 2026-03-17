"use client"

import { useEffect, useState } from "react";

export default function Home() {
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("http://localhost:5000")
      .then(res => res.json())
      .then(data => setMessage(data.message));
  }, []);

  return (
    <div style={{ textAlign: "center", marginTop: "200px" }}>
      <h1>AI Learning Assistant 🚀</h1>
      <p>{message}</p>
    </div>
  );
}

