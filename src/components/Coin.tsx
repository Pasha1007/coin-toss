import React, { useEffect, useRef, useState } from "react";
import { Container, Sprite, Texture, Assets, Graphics } from "pixi.js";
import { extend } from "@pixi/react";
import type { CoinSide } from "../types/game.types";
import { SimpleCoinAnimation } from "../utils/coinAnimation";
import { isPortrait } from "../utils/orientation";

extend({ Container, Sprite, Graphics });

interface CoinProps {
  side: CoinSide;
  isSpinning: boolean;
  width: number;
  height: number;
  shouldStartStopping?: boolean;
}

interface SimpleCoinState {
  rotation: number;
  yPosition: number;
  showTargetSide?: boolean;
}

const Coin: React.FC<CoinProps> = ({
  side,
  isSpinning,
  width,
  height,
  shouldStartStopping,
}) => {
  const [coinState, setCoinState] = useState<SimpleCoinState>({
    rotation: 0,
    yPosition: 0,
    showTargetSide: false,
  });

  const animationRef = useRef<SimpleCoinAnimation | null>(null);

  const calculateCoinSize = (w: number, h: number): number => {
    const portrait = isPortrait(w, h);

    if (portrait) {
      return Math.min(w * 0.5, h * 0.4);
    } else {
      return Math.min(w * 0.15, h * 0.25);
    }
  };

  const calculateCoinPosition = (
    w: number,
    h: number,
    yOffset: number,
  ): { x: number; y: number } => {
    const portrait = isPortrait(w, h);

    if (portrait) {
      return {
        x: w / 2,
        y: h * 0.5 + yOffset,
      };
    } else {
      return {
        x: w / 2,
        y: h * 0.45 + yOffset,
      };
    }
  };

  const coinSize = calculateCoinSize(width, height);

  const [headsTexture, setHeadsTexture] = useState<Texture | null>(null);
  const [tailsTexture, setTailsTexture] = useState<Texture | null>(null);
  const [texturesLoaded, setTexturesLoaded] = useState(false);

  useEffect(() => {
    const loadTextures = async () => {
      try {
        const [loadedHeads, loadedTails] = await Promise.all([
          Assets.load("/images/coin-heads.png"),
          Assets.load("/images/coin-tails.png"),
        ]);
        setHeadsTexture(loadedHeads as Texture);
        setTailsTexture(loadedTails as Texture);
        setTexturesLoaded(true);
      } catch (error) {
        console.error("Failed to load textures with Assets.load:", error);
        setTexturesLoaded(false);
      }
    };

    loadTextures();
  }, []);

  const hasStartedRef = useRef(false);
  const initialSideRef = useRef<CoinSide | null>(null);

  useEffect(() => {
    if (isSpinning) {
      if (!animationRef.current && !hasStartedRef.current) {
        hasStartedRef.current = true;
        initialSideRef.current = side;
        const animation = new SimpleCoinAnimation(
          side,
          (state) => {
            setCoinState({
              rotation: state.rotation,
              yPosition: state.yPosition,
              showTargetSide: state.showTargetSide || false,
            });
          },
          () => {
            console.log("Coin animation finished!");
            hasStartedRef.current = false;
            initialSideRef.current = null;
          },
        );

      animationRef.current = animation;
      animation.start();
    }
  } else {
      hasStartedRef.current = false;
      initialSideRef.current = null;
      if (animationRef.current) {
        animationRef.current.stop();
        animationRef.current = null;
      }

      const targetRotation = side === "heads" ? 0 : 180;
      requestAnimationFrame(() => {
        setCoinState({
          rotation: targetRotation,
          yPosition: 0,
          showTargetSide: true,
        });
      });
    }
  }, [isSpinning, side]);

  useEffect(() => {
    if (shouldStartStopping && animationRef.current && isSpinning) {
      animationRef.current.startStopping();
    }
  }, [shouldStartStopping, isSpinning]);

  useEffect(() => {
    if (isSpinning && animationRef.current && hasStartedRef.current) {
      animationRef.current.updateTargetSide(side);
    }
  }, [side, isSpinning]);

  const { rotation, yPosition, showTargetSide = false } = coinState;
  const currentCoinPosition = calculateCoinPosition(width, height, yPosition);

  if (!texturesLoaded || !headsTexture || !tailsTexture) {
    return (
      <pixiContainer x={currentCoinPosition.x} y={currentCoinPosition.y}>
        <pixiGraphics
          draw={(g: Graphics) => {
            g.clear();
            g.circle(0, 0, coinSize / 2).fill({ color: 0xcccccc });
          }}
        />
      </pixiContainer>
    );
  }

  const normalizedRotation = rotation % 360;
  const scaleX = Math.abs(Math.cos((normalizedRotation * Math.PI) / 180));
  const minScaleX = 0.1;

  let isHeadsVisible: boolean;
  let isTailsVisible: boolean;

  if (showTargetSide) {
    isHeadsVisible = side === "heads";
    isTailsVisible = side === "tails";
  } else {
    isHeadsVisible =
      (normalizedRotation >= 0 && normalizedRotation < 90) ||
      (normalizedRotation >= 270 && normalizedRotation < 360);
    isTailsVisible = normalizedRotation >= 90 && normalizedRotation < 270;
  }

  return (
    <pixiContainer x={currentCoinPosition.x} y={currentCoinPosition.y}>
      <pixiGraphics
        draw={(g: Graphics) => {
          g.clear();
          const shadowSize = coinSize * 0.5 * (1 - Math.abs(yPosition) / 100);
          const shadowAlpha = Math.max(0.05, 0.25 - Math.abs(yPosition) / 50);

          g.ellipse(0, coinSize * 0.5, shadowSize * 0.7, shadowSize * 0.1).fill(
            { color: 0x000000, alpha: shadowAlpha },
          );
        }}
      />

      <pixiContainer>
        <pixiSprite
          texture={headsTexture}
          anchor={0.5}
          width={coinSize * Math.max(scaleX, minScaleX)}
          height={coinSize}
          alpha={isHeadsVisible ? 1 : 0}
        />

        <pixiSprite
          texture={tailsTexture}
          anchor={0.5}
          width={coinSize * Math.max(scaleX, minScaleX)}
          height={coinSize}
          alpha={isTailsVisible ? 1 : 0}
        />
      </pixiContainer>
    </pixiContainer>
  );
};

export default Coin;
