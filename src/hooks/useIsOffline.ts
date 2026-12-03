import { useNetworkState } from "expo-network";

// True when the phone has no network, or has a network without internet.
// `undefined` (still checking) counts as online so we never flash a wrong banner.
export const useIsOffline = (): boolean => {
  const state = useNetworkState();

  return state.isConnected === false || state.isInternetReachable === false;
};
