export enum SceneId {
  INIT,
  MENU,
  SEARCH_GAME,
  LOBBY,
}

export class GameState {
  private _sceneId = SceneId.INIT;

  public get sceneId() {
    return this._sceneId;
  }
}

export const gameState = new GameState();
