import type { ApiResponse, CoinSide } from "../types/game.types";

export const fetchCoinResult = async (): Promise<ApiResponse> => {
  const requestStartTime = Date.now();
  const requestTime = new Date().toISOString();
  console.log(`[API] Request started at: ${requestTime}`);

  const delay = Math.floor(Math.random() * 1000) + 500;
  console.log(`[API] Simulated delay: ${delay}ms`);

  return new Promise((resolve) => {
    setTimeout(() => {
      const result: CoinSide = Math.random() > 0.5 ? "heads" : "tails";
      const response: ApiResponse = { result };
      const responseTime = new Date().toISOString();
      const totalTime = Date.now() - requestStartTime;

      console.log(`[API] Response received at: ${responseTime}`);
      console.log(`[API] Response data:`, response);
      console.log(`[API] Total request time: ${totalTime}ms`);

      resolve(response);
    }, delay);
  });
};
