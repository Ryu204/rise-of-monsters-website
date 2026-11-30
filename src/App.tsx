import { useCallback, useState, useSyncExternalStore } from "react";
import { gameState, SceneId } from "./game/state";
import { InitScene } from "./scenes/Init/Init";
import "./styles/index.css";
import type { LoggedInUser, ResponsedUser } from "./api/endpoints";
import LoginScreen from "./scenes/login/Login";

function getSceneComponent() {
  const sceneId = useSyncExternalStore(gameState.subscribe, gameState.sceneId);
  const [user, setUser] = useState<ResponsedUser | null>(null);

  const onBootComplete = useCallback((restoredUser: ResponsedUser | null) => {
    setUser(restoredUser);
    if (!restoredUser) gameState.setScene(SceneId.LOGIN);
    else gameState.setScene(SceneId.MENU);
  }, []);

  const onLoggedIn = useCallback((user: ResponsedUser) => {
    setUser(user);
    gameState.setScene(SceneId.MENU);
  }, []);

  switch (sceneId) {
    case SceneId.INIT:
      return <InitScene onComplete={onBootComplete} />;
    case SceneId.LOGIN:
      if (user) throw new Error("Login scene is entered with a non null user");
      return <LoginScreen onLoggedIn={onLoggedIn} />;
    case SceneId.MENU:
      return <div>Hello, MENU</div>;
    default:
      throw new Error("Unimplemented");
  }
}

export function App() {
  return <div>{getSceneComponent()}</div>;
}

export default App;
