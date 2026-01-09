import { Ticker } from "pixi.js";
import type { CoinSide } from "../types/game.types";

export interface CoinState {
  rotation: number;
  yPosition: number;
  scaleX: number;
  showTargetSide: boolean;
}

export class SimpleCoinAnimation {
  private targetSide: CoinSide;
  private onUpdate: (state: CoinState) => void;
  private onComplete: () => void;
  private ticker: Ticker;

  private velocityY = -15;
  private positionY = 0;

  private spinSpeed = 20;
  private currentRotation = 0;
  private totalRotations = 0;

  private gravity = 0.8;
  private bounceDamping = 0.7;
  private bounceCount = 0;
  private maxBounces = 2;

  private isAnimating = false;
  private shouldStartStopping = false;

  constructor(
    targetSide: CoinSide,
    onUpdate: (state: CoinState) => void,
    onComplete: () => void,
    ticker?: Ticker,
  ) {
    this.targetSide = targetSide;
    this.onUpdate = onUpdate;
    this.onComplete = onComplete;
    this.ticker = ticker || Ticker.shared;
  }

  start(): void {
    if (this.isAnimating) return;

    this.reset();
    this.isAnimating = true;
    this.ticker.add(this.animate, this);
  }

  stop(): void {
    if (!this.isAnimating) return;

    this.ticker.remove(this.animate, this);
    this.isAnimating = false;
  }

  updateTargetSide(newTargetSide: CoinSide): void {
    this.targetSide = newTargetSide;
  }

  startStopping(): void {
    this.shouldStartStopping = true;
  }

  private reset(): void {
    this.velocityY = -15;
    this.positionY = 0;
    this.spinSpeed = 20;
    this.currentRotation = 0;
    this.totalRotations = 0;
    this.bounceCount = 0;
    this.shouldStartStopping = false;
  }

  private animate = (): void => {
    if (!this.isAnimating) return;

    this.velocityY += this.gravity;
    this.positionY += this.velocityY;

    if (this.positionY >= 0 && this.velocityY > 0) {
      if (this.bounceCount < this.maxBounces) {
        this.positionY = 0;
        this.velocityY = -this.velocityY * this.bounceDamping;
        this.bounceCount++;
      } else {
        this.positionY = 0;
        this.velocityY = 0;
      }
    }

    const previousRotation = this.currentRotation;

    if (this.shouldStartStopping) {
      const scaleX = Math.abs(Math.cos((this.currentRotation * Math.PI) / 180));
      const currentScale = Math.max(scaleX, 0.1);

      if (currentScale > 0.8) {
        this.finishAnimation();
        return;
      }
    }

    this.currentRotation += this.spinSpeed;

    if (
      Math.floor(this.currentRotation / 360) >
      Math.floor(previousRotation / 360)
    ) {
      this.totalRotations++;
    }

    this.currentRotation %= 360;

    const scaleX = Math.abs(Math.cos((this.currentRotation * Math.PI) / 180));
    const currentScale = Math.max(scaleX, 0.1);

    const showTargetSide = this.shouldStartStopping && currentScale > 0.7;

    this.onUpdate({
      rotation: this.currentRotation,
      yPosition: this.positionY,
      scaleX: currentScale,
      showTargetSide: showTargetSide,
    });
  };

  private finishAnimation(): void {
    this.stop();

    const finalRotation = this.targetSide === "heads" ? 0 : 180;

    this.onUpdate({
      rotation: finalRotation,
      yPosition: 0,
      scaleX: 1,
      showTargetSide: true,
    });

    requestAnimationFrame(() => {
      this.onComplete();
    });
  }
}
