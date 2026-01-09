import React from "react";

interface PreloaderProps {
  width: number;
  height: number;
}

const Preloader: React.FC<PreloaderProps> = () => {
  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        backgroundColor: "#000000",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 10000,
      }}
    >
      <h1
        style={{
          color: "#FFFFFF",
          fontSize: "3rem",
          fontWeight: "bold",
          textShadow: "2px 2px 4px rgba(0, 0, 0, 0.5)",
          fontFamily: "Arial, sans-serif",
        }}
      >
        Coin Toss Game
      </h1>
    </div>
  );
};

export default Preloader;
