import React, { useEffect, useRef } from "react";
import { Container, Graphics, Text, TextStyle } from "pixi.js";
import { extend } from "@pixi/react";
import { gsap } from "gsap";
import { isPortrait } from "../utils/orientation";

extend({ Container, Graphics, Text });

interface ResultPopupProps {
  isWinner: boolean | null;
  width: number;
  height: number;
  playerChoice: string | null;
  result: string | null;
}

const ResultPopup: React.FC<ResultPopupProps> = ({
  isWinner,
  width,
  height,
  playerChoice,
  result,
}) => {
  const containerRef = useRef<Container>(null);
  const backdropRef = useRef<Graphics>(null);
  const popupRef = useRef<Container>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    if (
      isWinner !== null &&
      containerRef.current &&
      backdropRef.current &&
      popupRef.current
    ) {
      if (timelineRef.current) {
        timelineRef.current.kill();
      }

      backdropRef.current.alpha = 0;
      popupRef.current.scale.set(0);
      containerRef.current.visible = true;

      const tl = gsap.timeline();

      timelineRef.current = tl;

      tl.to(backdropRef.current, {
        alpha: 0.6,
        duration: 0.3,
        ease: "power2.out",
      })

        .to(
          popupRef.current.scale,
          {
            x: 1,
            y: 1,
            duration: 0.5,
            ease: "back.out(1.7)",
          },
          "-=0.2",
        )

        .to(
          {},
          {
            duration: 1.5,
          },
        )

        .to(popupRef.current.scale, {
          x: 0,
          y: 0,
          duration: 0.4,
          ease: "back.in(1.7)",
        })

        .to(
          backdropRef.current,
          {
            alpha: 0,
            duration: 0.3,
            ease: "power2.in",
          },
          "-=0.2",
        )

        .to(
          {},
          {
            duration: 0,
            onComplete: () => {
              if (containerRef.current) {
                containerRef.current.visible = false;
              }
            },
          },
        );
    } else {
      if (containerRef.current) {
        containerRef.current.visible = false;
      }

      if (timelineRef.current) {
        timelineRef.current.kill();
        timelineRef.current = null;
      }
    }
  }, [isWinner]);

  if (isWinner === null) return null;

  const portrait = isPortrait(width, height);
  const popupWidth = portrait
    ? Math.min(width * 0.9, 350)
    : Math.min(width * 0.6, 450);
  const popupHeight = portrait ? 180 : 200;
  const cornerRadius = 20;

  const mainFontSize = portrait ? 40 : 48;
  const subtitleFontSize = portrait ? 20 : 24;

  const message = isWinner ? "You Won!" : "You Lose!";

  const formatSubtitle = () => {
    if (playerChoice && result) {
      const prediction =
        playerChoice.charAt(0).toUpperCase() + playerChoice.slice(1);
      const actualResult = result.charAt(0).toUpperCase() + result.slice(1);
      return {
        line1: `Your prediction: "${prediction}"`,
        line2: `Result: "${actualResult}"`,
      };
    }
    return {
      line1: isWinner ? "Congratulations!" : "Better luck next time!",
      line2: null,
    };
  };

  const subtitle = formatSubtitle();
  const primaryColor = isWinner ? 0x4caf50 : 0xf44336;
  const borderColor = isWinner ? 0x66bb6a : 0xef5350;

  const popupY = portrait ? height * 0.45 : height * 0.5;

  return (
    <pixiContainer ref={containerRef} visible={false}>
      <pixiGraphics
        ref={backdropRef}
        draw={(g: Graphics) => {
          g.clear();
          g.rect(0, 0, width, height).fill({ color: 0x000000, alpha: 0.6 });
        }}
      />

      <pixiContainer ref={popupRef} x={width / 2} y={popupY} scale={0}>
        <pixiGraphics
          draw={(g: Graphics) => {
            g.clear();
            g.roundRect(
              -popupWidth / 2,
              -popupHeight / 2,
              popupWidth,
              popupHeight,
              cornerRadius,
            ).fill({ color: 0x1a1a1a, alpha: 0.95 });

            g.roundRect(
              -popupWidth / 2,
              -popupHeight / 2,
              popupWidth,
              popupHeight,
              cornerRadius,
            ).stroke({ width: 3, color: borderColor, alpha: 0.8 });
          }}
        />

        <pixiText
          text={message}
          x={0}
          y={portrait ? -25 : -30}
          anchor={0.5}
          style={
            new TextStyle({
              fill: primaryColor,
              fontSize: mainFontSize,
              fontWeight: "bold",
              stroke: { width: 2, color: 0xffffff, alpha: 0.3 },
              dropShadow: {
                color: "#000000",
                alpha: 0.8,
                angle: Math.PI / 6,
                blur: 6,
                distance: 4,
              },
            })
          }
        />

        <pixiText
          text={subtitle.line1}
          x={0}
          y={portrait ? 10 : 15}
          anchor={0.5}
          style={
            new TextStyle({
              fill: 0xe0e0e0,
              fontSize: subtitleFontSize,
              fontWeight: "700",
              letterSpacing: 0.5,
              stroke: { width: 1, color: 0x000000, alpha: 0.3 },
              dropShadow: {
                color: "#000000",
                alpha: 0.8,
                angle: Math.PI / 6,
                blur: 6,
                distance: 3,
              },
            })
          }
        />

        {subtitle.line2 && (
          <pixiText
            text={subtitle.line2}
            x={0}
            y={portrait ? 35 : 45}
            anchor={0.5}
            style={
              new TextStyle({
                fill: 0xe0e0e0,
                fontSize: subtitleFontSize,
                fontWeight: "700",
                letterSpacing: 0.5,
                stroke: { width: 1, color: 0x000000, alpha: 0.3 },
                dropShadow: {
                  color: "#000000",
                  alpha: 0.8,
                  angle: Math.PI / 6,
                  blur: 6,
                  distance: 3,
                },
              })
            }
          />
        )}
      </pixiContainer>
    </pixiContainer>
  );
};

export default ResultPopup;
