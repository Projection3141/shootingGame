/**
 * App.js
 * - 네비게이션 최상단 구성
 */

import React, {useEffect} from "react";
import * as NavigationBar from "expo-navigation-bar";
import { AppProviders } from "./AppProviders";
import AppLayout from "./AppLayout";

export default function App() {

  useEffect(() => {
    // 배경 투명 + 버튼 숨김
    NavigationBar.setBackgroundColorAsync("transparent");
    NavigationBar.setVisibilityAsync("hidden"); // 숨김
  }, []);

  return (
    <AppProviders>
      <AppLayout /> 
    </AppProviders>
  );
}



// import React from "react";
// import { NavigationContainer } from "@react-navigation/native";
// import { createNativeStackNavigator } from "@react-navigation/native-stack";
// import { AppProviders } from "./AppProviders";

// import StartScreen from "./screens/StartScreen";
// import MainScreen from "./screens/MainScreen";
// import CollectionScreen from "./screens/CollectionScreen";
// import GameScreen from "./screens/GameScreen";
// import ShopScreen from "./screens/ShopScreen";


// const Stack = createNativeStackNavigator();

// export default function App() {
//   return (
//     <AppProviders>
//       <NavigationContainer>
//         <Stack.Navigator screenOptions={{ headerShown: false }}>
//           <Stack.Screen name="Start" component={StartScreen} />
//           <Stack.Screen name="Main" component={MainScreen} />
//           <Stack.Screen name="Collection" component={CollectionScreen} />
//           <Stack.Screen name="Game" component={GameScreen} />
//           <Stack.Screen name="Shop" component={ShopScreen} />
//         </Stack.Navigator>
//       </NavigationContainer>
//     </AppProviders>
//   );
// }
