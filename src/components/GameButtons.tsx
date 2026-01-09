import React, { useRef, useEffect, useState } from "react";
import { Container, Graphics, Text, Sprite, Texture, Assets, TextStyle, Rectangle } from "pixi.js";
import { extend } from "@pixi/react";
import { gsap } from "gsap";
import type { CoinSide } from "../types/game.types";
import { isPortrait } from "../utils/orientation";

extend({ Container, Graphics, Text, Sprite });

interface GameButtonsProps {
  onChoice: (choice: CoinSide) => void;
  disabled: boolean;
  width: number;
  height: number;
}

const GameButtons: React.FC<GameButtonsProps> = ({
  onChoice,
  disabled,
  width,
  height,
}) => {
  const headsTextRef = useRef<Text>(null);
  const headsCoinRef = useRef<Sprite>(null);
  const headsButtonRef = useRef<Container>(null);
  const [headsTexture, setHeadsTexture] = useState<Texture | null>(null);
  const [isHeadsHovered, setIsHeadsHovered] = useState(false);

  const tailsTextRef = useRef<Text>(null);
  const tailsCoinRef = useRef<Sprite>(null);
  const tailsButtonRef = useRef<Container>(null);
  const [tailsTexture, setTailsTexture] = useState<Texture | null>(null);
  const [isTailsHovered, setIsTailsHovered] = useState(false);

  const calculateButtonPositions = (
    w: number,
    h: number,
  ): {
    buttonY: number;
    buttonXLeft: number;
    buttonXRight: number;
    buttonWidth: number;
  } => {
    const portrait = isPortrait(w, h);

    if (portrait) {
      return {
        buttonY: h * 0.795,
        buttonXLeft: w * 0.25,
        buttonXRight: w * 0.75,
        buttonWidth: Math.min(w * 0.3, 180),
      };
    } else {
      return {
        buttonY: h * 0.795,
        buttonXLeft: w * 0.4,
        buttonXRight: w * 0.6,
        buttonWidth: Math.min(w * 0.35, 200),
      };
    }
  };

  const { buttonY, buttonXLeft, buttonXRight, buttonWidth } =
    calculateButtonPositions(width, height);
  const buttonHeight = 70;
  const initialTextY = buttonY + buttonHeight / 2;

  useEffect(() => {
    const loadTextures = async () => {
      try {
        const [headsTex, tailsTex] = await Promise.all([
          Assets.load("/images/coin-heads.png"),
          Assets.load("/images/coin-tails.png"),
        ]);
        setHeadsTexture(headsTex as Texture);
        setTailsTexture(tailsTex as Texture);
      } catch (error) {
        console.error("Failed to load coin textures:", error);
      }
    };
    loadTextures();
  }, []);

  useEffect(() => {
    if (disabled) {
      requestAnimationFrame(() => {
        setIsHeadsHovered(false);
        setIsTailsHovered(false);
      });
    }
  }, [disabled]);

  useEffect(() => {
    if (!headsTextRef.current || !headsCoinRef.current) return;

    if (isHeadsHovered && !disabled) {
      gsap.to(headsTextRef.current, {
        y: initialTextY - 40,
        alpha: 0,
        duration: 0.3,
        ease: "power2.out",
      });

      gsap.to(headsCoinRef.current, {
        x: buttonXLeft,
        y: initialTextY,
        alpha: 1,
        duration: 0.3,
        ease: "power2.out",
      });
    } else {
      gsap.to(headsTextRef.current, {
        y: initialTextY,
        alpha: 1,
        duration: 0.3,
        ease: "power2.out",
      });

      gsap.to(headsCoinRef.current, {
        x: buttonXLeft,
        y: initialTextY + 50,
        alpha: 0,
        duration: 0.3,
        ease: "power2.in",
      });
    }
  }, [isHeadsHovered, disabled, initialTextY, buttonXLeft]);

  useEffect(() => {
    if (!tailsTextRef.current || !tailsCoinRef.current) return;

    if (isTailsHovered && !disabled) {
      gsap.to(tailsTextRef.current, {
        y: initialTextY - 40,
        alpha: 0,
        duration: 0.3,
        ease: "power2.out",
      });

      gsap.to(tailsCoinRef.current, {
        x: buttonXRight,
        y: initialTextY,
        alpha: 1,
        duration: 0.3,
        ease: "power2.out",
      });
    } else {
      gsap.to(tailsTextRef.current, {
        y: initialTextY,
        alpha: 1,
        duration: 0.3,
        ease: "power2.out",
      });

      gsap.to(tailsCoinRef.current, {
        x: buttonXRight,
        y: initialTextY + 50,
        alpha: 0,
        duration: 0.3,
        ease: "power2.in",
      });
    }
  }, [isTailsHovered, disabled, initialTextY, buttonXRight]);

  const [pressedButton, setPressedButton] = React.useState<number | null>(null);

  const drawButton = (
    x: number,
    y: number,
    color: number,
    buttonId: number,
  ) => {
    const isPressed = pressedButton === buttonId;
    const buttonScale = isPressed ? 0.95 : 1;
    const shadowOffset = isPressed ? 2 : 4;
    const brightness = disabled ? 0.5 : 1;
    const isHeads = buttonId === 1;
    const isTails = buttonId === 2;

    const lightColor = color;

    return (
      <pixiContainer
        ref={isHeads ? headsButtonRef : isTails ? tailsButtonRef : undefined}
        x={x}
        y={y}
        scale={buttonScale}
        eventMode={disabled ? "none" : "static"}
        onPointerEnter={() => {
          if (isHeads && !disabled) {
            setIsHeadsHovered(true);
          } else if (isTails && !disabled) {
            setIsTailsHovered(true);
          }
        }}
        onPointerLeave={() => {
          if (isHeads) {
            setIsHeadsHovered(false);
          } else if (isTails) {
            setIsTailsHovered(false);
          }
        }}
      >
        <pixiGraphics
          draw={(g: Graphics) => {
            g.clear();
            g.roundRect(
              shadowOffset,
              shadowOffset,
              buttonWidth,
              buttonHeight,
              12,
            ).fill({ color: 0x000000, alpha: 0.3 });
          }}
        />

        <pixiGraphics
          draw={(g: Graphics) => {
            g.clear();
            g.roundRect(0, 0, buttonWidth, buttonHeight, 12).fill({
              color: disabled ? 0x666666 : lightColor,
              alpha: brightness,
            });

            g.roundRect(0, 0, buttonWidth, buttonHeight / 3, 12).fill({
              color: 0xffffff,
              alpha: disabled ? 0 : 0.2,
            });

            g.roundRect(0, 0, buttonWidth, buttonHeight, 12).stroke({
              width: 3,
              color: disabled ? 0x444444 : 0x000000,
              alpha: 0.3,
            });
          }}
          hitArea={new Rectangle(0, 0, buttonWidth, buttonHeight)}
          eventMode={disabled ? "none" : "static"}
          onPointerDown={() => {
            if (!disabled) {
              setPressedButton(buttonId);
              const choice =
                x < buttonXLeft + (buttonXRight - buttonXLeft) / 2
                  ? "heads"
                  : "tails";
              onChoice(choice);
              setTimeout(() => setPressedButton(null), 200);
            }
          }}
          onPointerUp={() => setPressedButton(null)}
          onPointerOut={() => {
            setPressedButton(null);
            if (isHeads) {
              setIsHeadsHovered(false);
            } else if (isTails) {
              setIsTailsHovered(false);
            }
          }}
          cursor={disabled ? "default" : "pointer"}
        />
      </pixiContainer>
    );
  };

  const coinSize = 40;

  return (
    <pixiContainer>
      {drawButton(buttonXLeft - buttonWidth / 2, buttonY, 0x4caf50, 1)}
      {headsTexture && (
        <pixiSprite
          ref={headsCoinRef}
          texture={headsTexture}
          x={buttonXLeft}
          y={initialTextY + 50}
          anchor={0.5}
          width={coinSize}
          height={coinSize}
          alpha={0}
        />
      )}

      <pixiText
        ref={headsTextRef}
        text="HEADS"
        x={buttonXLeft}
        y={initialTextY}
        anchor={0.5}
        style={
          new TextStyle({
            fill: 0xffffff,
            fontSize: 28,
            fontWeight: "bold",
            stroke: { width: 2, color: 0x000000, alpha: 0.5 },
            dropShadow: {
              color: "#000000",
              alpha: 0.6,
              angle: Math.PI / 6,
              blur: 4,
              distance: 3,
            },
          })
        }
      />

      {drawButton(buttonXRight - buttonWidth / 2, buttonY, 0x2196f3, 2)}
      {tailsTexture && (
        <pixiSprite
          ref={tailsCoinRef}
          texture={tailsTexture}
          x={buttonXRight}
          y={initialTextY + 50}
          anchor={0.5}
          width={coinSize}
          height={coinSize}
          alpha={0}
        />
      )}

      <pixiText
        ref={tailsTextRef}
        text="TAILS"
        x={buttonXRight}
        y={initialTextY}
        anchor={0.5}
        style={
          new TextStyle({
            fill: 0xffffff,
            fontSize: 28,
            fontWeight: "bold",
            stroke: { width: 2, color: 0x000000, alpha: 0.5 },
            dropShadow: {
              color: "#000000",
              alpha: 0.6,
              angle: Math.PI / 6,
              blur: 4,
              distance: 3,
            },
          })
        }
      />
    </pixiContainer>
  );
};

export default GameButtons;
