import { isRunningInExpoGo } from "expo";
import Constants, { ExecutionEnvironment } from "expo-constants";

// True when the app runs inside Expo Go. Expo Go cannot run the audio
// background service / lock-screen controls and has no audio-library
// permission; those only exist in a development or release build.
// Several checks are combined because any single one can miss on some versions.
export const isExpoGo: boolean =
  isRunningInExpoGo() ||
  Constants.executionEnvironment === ExecutionEnvironment.StoreClient ||
  Constants.appOwnership === "expo";
