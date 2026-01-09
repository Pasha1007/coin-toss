import React, { useEffect, useState } from "react";
import { Container, Sprite, Texture, Assets } from "pixi.js";
import { extend } from "@pixi/react";
import { isPortrait } from "../utils/orientation";

extend({ Container, Sprite });

interface BackgroundProps {
  width: number;
  height: number;
}

const Background: React.FC<BackgroundProps> = ({ width, height }) => {
  const [backgroundTexture, setBackgroundTexture] = useState<Texture | null>(
    null,
  );
  const [textureLoaded, setTextureLoaded] = useState(false);

  useEffect(() => {
    const loadTexture = async () => {
      try {
        const portrait = isPortrait(width, height);
        const imagePath = portrait
          ? "/images/background-mobile.png"
          : "/images/background.jpg";
        const loadedTexture = await Assets.load(imagePath);
        setBackgroundTexture(loadedTexture as Texture);
        setTextureLoaded(true);
      } catch (error) {
        console.error(
          "Failed to load background texture with Assets.load:",
          error,
        );
        setTextureLoaded(false);
      }
    };

    loadTexture();
  }, [width, height]);

  if (!textureLoaded || !backgroundTexture) {
    return null;
  }

  const textureWidth = backgroundTexture.width;
  const textureHeight = backgroundTexture.height;
  const scaleX = width / textureWidth;
  const scaleY = height / textureHeight;
  const scale = Math.max(scaleX, scaleY);

  const scaledWidth = textureWidth * scale;
  const scaledHeight = textureHeight * scale;
  const x = (width - scaledWidth) / 2;
  const y = (height - scaledHeight) / 2;

  return (
    <pixiContainer>
      <pixiSprite
        texture={backgroundTexture}
        x={x}
        y={y}
        width={scaledWidth}
        height={scaledHeight}
      />
    </pixiContainer>
  );
};

export default Background;
