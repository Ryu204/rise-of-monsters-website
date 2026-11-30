export enum SceneId {
  INIT,
  LOGIN,
  MENU,
  SEARCH_GAME,
  LOBBY,
}

export class GameState {
  private _sceneId = SceneId.INIT;
  private listeners = new Set<() => void>();

  public sceneId = (): SceneId => {
    return this._sceneId;
  };

  public subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  public setScene(id: SceneId) {
    this._sceneId = id;
    for (const listener of this.listeners) {
      listener();
    }
  }
}

export const gameState = new GameState();
