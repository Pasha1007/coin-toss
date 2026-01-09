import React, { useState, useCallback, useEffect, useRef } from "react";
import { Container, Sprite, Graphics, Text, Assets } from "pixi.js";
import { Application, extend } from "@pixi/react";
import Confetti from "react-confetti";
import Coin from "./components/Coin";
import GameButtons from "./components/GameButtons";
import ResultPopup from "./components/ResultPopup";
import Background from "./components/Background";
import LoadingIndicator from "./components/LoadingIndicator";
import Preloader from "./components/Preloader";
import { fetchCoinResult } from "./api/coinMockApi";
import type { CoinSide, GameState } from "./types/game.types";
import "./styles/App.css";

extend({ Container, Sprite, Graphics, Text });

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>({
    status: "idle",
    playerChoice: null,
    result: null,
    isWinner: null,
  });
  const [isWaitingForApi, setIsWaitingForApi] = useState(false);

  const [windowSize, setWindowSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  const [showResultPopup, setShowResultPopup] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [assetsLoaded, setAssetsLoaded] = useState(false);
  const [shouldStartStopping, setShouldStartStopping] = useState(false);
  const confettiCompleteRef = useRef(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const coinFlipSoundRef = useRef<HTMLAudioElement | null>(null);
  const victorySoundRef = useRef<HTMLAudioElement | null>(null);
  const defeatSoundRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const loadAllAssets = async () => {
      try {
        await Promise.all([
          Assets.load("/images/coin-heads.png"),
          Assets.load("/images/coin-tails.png"),
          Assets.load("/images/background.jpg"),
          Assets.load("/images/background-mobile.png"),
        ]);

        coinFlipSoundRef.current = new Audio("/sounds/coin-flip-sound.mp3");
        coinFlipSoundRef.current.preload = "auto";
        coinFlipSoundRef.current.playbackRate = 0.6;

        victorySoundRef.current = new Audio("/sounds/vicrory-sound.mp3");
        victorySoundRef.current.preload = "auto";

        defeatSoundRef.current = new Audio("/sounds/fail-sound.mp3");
        defeatSoundRef.current.preload = "auto";

        await new Promise((resolve) => setTimeout(resolve, 100));

        setAssetsLoaded(true);
        console.log("[App] All assets loaded successfully");
      } catch (error) {
        console.error("[App] Error loading assets:", error);
        setAssetsLoaded(true);
      }
    };

    loadAllAssets();

    return () => {
      if (coinFlipSoundRef.current) {
        coinFlipSoundRef.current.pause();
        coinFlipSoundRef.current = null;
      }
      if (victorySoundRef.current || defeatSoundRef.current) {
        victorySoundRef.current?.pause();
        victorySoundRef.current = null;
        defeatSoundRef.current?.pause();
        defeatSoundRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleChoice = useCallback(async (choice: CoinSide) => {
    const spinStartTime = Date.now();

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    setShowResultPopup(false);
    setShouldStartStopping(false);

    if (coinFlipSoundRef.current) {
      coinFlipSoundRef.current.currentTime = 0;
      coinFlipSoundRef.current.play().catch((error) => {
        console.warn("[App] Could not play coin flip sound:", error);
      });
    }

    setGameState({
      status: "spinning",
      playerChoice: choice,
      result: null,
      isWinner: null,
    });

    try {
      console.log(`[App] API call initiated at: ${new Date().toISOString()}`);
      console.log(`[App] Player choice: ${choice}`);

      setIsWaitingForApi(true);
      const apiResult = await fetchCoinResult();
      setIsWaitingForApi(false);

      console.log(`[App] API result received:`, apiResult);
      console.log(
        `[App] Player choice: ${choice}, API result: ${apiResult.result}`,
      );

      setGameState((prev) => ({
        ...prev,
        result: apiResult.result,
      }));

      console.log(`[App] Continuing to spin for 1 more second...`);
      await new Promise((resolve) => setTimeout(resolve, 1000));

      console.log(`[App] Signaling animation to start stopping...`);
      setShouldStartStopping(true);

      const isWinner = choice === apiResult.result;
      console.log(
        `[App] Winner calculation: ${choice} === ${apiResult.result} = ${isWinner}`,
      );

      const animationStopDuration = 1500;
      await new Promise((resolve) =>
        setTimeout(resolve, animationStopDuration),
      );

      setGameState({
        status: "showing-result",
        playerChoice: choice,
        result: apiResult.result,
        isWinner,
      });

      setShowResultPopup(true);

      if (isWinner) {
        confettiCompleteRef.current = false;
        setShowConfetti(true);

        if (victorySoundRef.current) {
          victorySoundRef.current.currentTime = 0;
          victorySoundRef.current.play().catch((error) => {
            console.warn("[App] Could not play victory sound:", error);
          });
        }
      } else {
        if (defeatSoundRef.current) {
          defeatSoundRef.current.currentTime = 0;
          defeatSoundRef.current.play().catch((error) => {
            console.warn("[App] Could not play defeat sound:", error);
          });
        }
      }

      console.log(
        `[App] Game state updated to 'showing-result' with isWinner: ${isWinner}`,
      );

      if (!isWinner) {
        timeoutRef.current = setTimeout(() => {
          setGameState({
            status: "idle",
            playerChoice: null,
            result: apiResult.result,
            isWinner: null,
          });
          setShowResultPopup(false);
        }, 3500);
      } else {
        timeoutRef.current = setTimeout(() => {
          if (!confettiCompleteRef.current) {
            setGameState({
              status: "idle",
              playerChoice: null,
              result: apiResult.result,
              isWinner: null,
            });
            setShowConfetti(false);
            setShowResultPopup(false);
          }
        }, 7000);
      }
    } catch (error) {
      setIsWaitingForApi(false);
      console.error("[App] API error occurred:", error);
      console.error("[App] Error details:", {
        timestamp: new Date().toISOString(),
        playerChoice: choice,
        error: error instanceof Error ? error.message : String(error),
      });

      const maxAnimationDuration = 4000;
      const elapsed = Date.now() - spinStartTime;
      const remainingTime = Math.max(0, maxAnimationDuration - elapsed);
      await new Promise((resolve) => setTimeout(resolve, remainingTime));

      setGameState({
        status: "idle",
        playerChoice: null,
        result: null,
        isWinner: null,
      });

      setShowResultPopup(false);
      setShowConfetti(false);
    }
  }, []);

  const { width, height } = windowSize;
  const isSpinning = gameState.status === "spinning";
  const currentSide = gameState.result || "heads";

  if (!assetsLoaded) {
    return <Preloader width={windowSize.width} height={windowSize.height} />;
  }

  return (
    <div className="game-container">
      {showConfetti && gameState.isWinner && (
        <Confetti
          width={width}
          height={height}
          recycle={false}
          numberOfPieces={300}
          gravity={-0.3}
          initialVelocityY={{ min: -40, max: -20 }}
          initialVelocityX={{ min: -25, max: 25 }}
          wind={0.05}
          friction={0.99}
          tweenDuration={2000}
          confettiSource={{
            x: width / 2,
            y: height,
            w: 0,
            h: 0,
          }}
          onConfettiComplete={() => {
            confettiCompleteRef.current = true;
            setTimeout(() => {
              setGameState((prev) => ({
                status: "idle",
                playerChoice: null,
                result: prev.result,
                isWinner: null,
              }));
              setShowConfetti(false);
              setShowResultPopup(false);
            }, 500);
          }}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            pointerEvents: "none",
            zIndex: 9999,
          }}
        />
      )}

      <Application
        width={width}
        height={height}
        backgroundColor={0xffffff}
        antialias={true}
        resolution={window.devicePixelRatio || 1}
        autoDensity={true}
      >
        <Background width={width} height={height} />

        <Coin
          side={currentSide}
          isSpinning={isSpinning}
          width={width}
          height={height}
          shouldStartStopping={shouldStartStopping}
        />

        {isWaitingForApi && <LoadingIndicator width={width} height={height} />}

        <GameButtons
          onChoice={handleChoice}
          disabled={gameState.status !== "idle"}
          width={width}
          height={height}
        />

        {showResultPopup && (
          <ResultPopup
            isWinner={gameState.isWinner}
            width={width}
            height={height}
            playerChoice={gameState.playerChoice}
            result={gameState.result}
          />
        )}
      </Application>
    </div>
  );
};

export default App;
