import { gameState, SceneId } from "./game/state";
import { InitScene } from "./scenes/Init/Init";
import "./styles/index.css";

function getSceneComponent() {
  switch (gameState.sceneId) {
    case SceneId.INIT:
      return <InitScene />;
    default:
      throw new Error("Unimplemented");
  }
}

export function App() {
  return <div>{getSceneComponent()}</div>;
}

export default App;
