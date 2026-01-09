import React, { useEffect, useRef } from "react";
import { Container, Graphics, Text, TextStyle, Ticker } from "pixi.js";
import { extend } from "@pixi/react";
import { isPortrait } from "../utils/orientation";

extend({ Container, Graphics, Text });

interface LoadingIndicatorProps {
  width: number;
  height: number;
}

const LoadingIndicator: React.FC<LoadingIndicatorProps> = ({
  width,
  height,
}) => {
  const [rotation, setRotation] = React.useState(0);
  const tickerRef = useRef<Ticker | null>(null);

  useEffect(() => {
    const ticker = Ticker.shared;
    const animate = () => {
      setRotation((prev) => (prev + 0.12) % (Math.PI * 2));
    };

    ticker.add(animate);
    tickerRef.current = ticker;

    return () => {
      if (tickerRef.current) {
        tickerRef.current.remove(animate);
        tickerRef.current = null;
      }
    };
  }, []);

  const centerX = width / 2;
  const centerY = isPortrait(width, height) ? height * 0.68 : height * 0.65;
  const radius = 20;

  return (
    <pixiContainer>
      <pixiGraphics
        draw={(g: Graphics) => {
          g.clear();
          g.circle(centerX, centerY, radius).stroke({
            width: 5,
            color: 0x1976d2,
            alpha: 0.3,
          });
        }}
      />

      <pixiContainer>
        <pixiGraphics
          draw={(g: Graphics) => {
            g.clear();
            const arcLength = Math.PI * 1.5;
            g.arc(
              centerX,
              centerY,
              radius,
              rotation,
              rotation + arcLength,
            ).stroke({ width: 6, color: 0x2196f3 });
          }}
        />
      </pixiContainer>

      <pixiText
        text="Waiting for result from API"
        x={width / 2}
        y={centerY + 50}
        anchor={0.5}
        style={
          new TextStyle({
            fill: 0xffffff,
            fontSize: 18,
            fontWeight: "bold",
            stroke: { width: 2, color: 0x2196f3 },
            dropShadow: {
              color: "#000000",
              alpha: 0.7,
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

export default LoadingIndicator;
