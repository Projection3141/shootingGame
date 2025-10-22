import React from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { CollectionProvider } from "./context/CollectionContext";
import { BgmProvider } from "./context/BgmContext";
import { GoldProvider } from "./context/GoldContext";

export function AppProviders({ children }) {
  return (
    <SafeAreaProvider>
      <CollectionProvider>
        <GoldProvider>
          <BgmProvider>{children}</BgmProvider>
        </GoldProvider>
      </CollectionProvider>
    </SafeAreaProvider>
  );
}
