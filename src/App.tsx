import { useSyncExternalStore } from "react";
import { gameState, SceneId } from "./game/state";
import { InitScene } from "./scenes/Init/Init";
import "./styles/index.css";

function getSceneComponent() {
  const sceneId = useSyncExternalStore(gameState.subscribe, gameState.sceneId);

  switch (sceneId) {
    case SceneId.INIT:
      return <InitScene onComplete={() => gameState.setScene(SceneId.LOGIN)} />;
    case SceneId.LOGIN:
      return (
        <div>
          <p>WTF</p>
        </div>
      );
    default:
      throw new Error("Unimplemented");
  }
}

export function App() {
  return <div>{getSceneComponent()}</div>;
}

export default App;
