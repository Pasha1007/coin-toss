export type CoinSide = "heads" | "tails";
export type GameStatus = "idle" | "spinning" | "showing-result";

export interface GameState {
  status: GameStatus;
  playerChoice: CoinSide | null;
  result: CoinSide | null;
  isWinner: boolean | null;
}

export interface ApiResponse {
  result: CoinSide;
}
