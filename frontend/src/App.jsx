import { useEffect, useState } from "react";
import api from "./services/api";

function App() {
  const [message, setMessage] = useState("Connecting to backend...");

  useEffect(() => {
    const testConnection = async () => {
      try{
        const response = await api.get("/books", {
          params: { limit: 100 }
        });

        setMessage(
          `Backend connected successfully! Books found: ${response.data.count}`
        );
      } catch (error) {
        console.error("Backend connection error:", error);
        setMessage("Unable to connect to backend.");
      }
    };

    testConnection();
  }, []);

  return (
    <div>
      <h1>Library Management System</h1>
      <p>{message}</p>
    </div>
  );
}

export default App;
