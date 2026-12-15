import { useEffect, useState } from "react";
import api from "./services/api";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";

function App() {
  return (
    <BrowserRouter>
    <Navbar/>
    
    <Routes>
      <Route path="/" element={<Home />} />
    </Routes>

    <Footer />
    </BrowserRouter>
  );
}

export default App;
