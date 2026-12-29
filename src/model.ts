import Tile from "./tile.js";
import Event from "./event.js";
import { AStarPath } from "./astarpath.js";
import { DijkstraPath } from "./dijkstrapath.js";

enum State {
  INITIAL_STATE, FIND_PATH_STATE
}

enum PathAlgorithm {
  A_STAR,
  DIJKSTRA
}

export default class Model {
  grid: Tile[][] = [];
  gridSize: number;

  pathLength: number = 0;

  isWallPaintMode: boolean = false;

  toggleWallEvent: Event = new Event();
  startMovedEvent: Event = new Event();
  goalMovedEvent: Event = new Event();
  drawFinalPathEvent: Event = new Event();
  endPathStateEvent: Event = new Event();

  startTile: Tile | null = null;
  goalTile: Tile | null = null;

  state: State = State.INITIAL_STATE;
  pathAlgorithm: PathAlgorithm = PathAlgorithm.A_STAR;

  startTileDragMode: boolean = false;
  goalTileDragMode: boolean = false;

  includesDiagonals: boolean = false;

  constructor() {
    this.gridSize = 50;

    this.constructTiles();

    this.setStartTile(this.getTileAt(6, 6)!);
    this.setGoalTile(this.getTileAt(14, 16)!);
  }

  setStartTile(tile: Tile) {
    if (tile === null || tile.isGoal) return null;
    if (this.startTile !== null) this.startTile.isStart = false;
    this.startTile = tile;
    this.startTile.isStart = true;
  }

  setGoalTile(tile: Tile) {
    if (tile === null || tile.isStart) return null;
    if (this.goalTile !== null) this.goalTile.isGoal = false;
    this.goalTile = tile;
    this.goalTile.isGoal = true;
  }

  constructTiles() {
    this.grid = new Array(this.gridSize)
      .fill(0)
      .map((_, y) =>
        new Array(this.gridSize).fill(0).map((_, x) => new Tile(x, y))
      );
  }

  play(move: any) {
    console.log(move);
  }

  handleTileMouseEvent(eventType: string, tile: Tile) {
    switch (eventType) {
      case "mousedown": {
        if (tile.isStart){
          this.startTileDragMode = true;
        } else if (tile.isGoal){
          this.goalTileDragMode = true;
        } else {
          this.isWallPaintMode = true;
          this.handleTileMouseEvent("mouseover", tile);
          
        }
        break;
      }

      case "mouseover": {
        if (this.startTileDragMode) {
          this.moveStart(tile);
        } else if (this.goalTileDragMode) {
          this.moveGoal(tile);
        } else if (this.isWallPaintMode && !tile.isStart && !tile.isGoal) {
          this.endPathState();
          tile.isWall = true;
          this.toggleWallEvent.trigger(tile);
        }
        break;
      }

      default: {
        throw new Error(eventType + "Event type not implemented.");
      }
    }
  }

  // The start and goal can go anywhere but on a wall or on each other.
  moveStart(tile: Tile) {
    if (tile.isWall || tile.isGoal || tile.isStart) return;
    this.setStartTile(tile);
    this.endPathState();
    this.startMovedEvent.trigger(tile);
  }

  moveGoal(tile: Tile) {
    if (tile.isWall || tile.isStart || tile.isGoal) return;
    this.setGoalTile(tile);
    this.endPathState();
    this.goalMovedEvent.trigger(tile);
  }

  // The path that is shown no longer fits the grid.
  endPathState() {
    if (this.state !== State.FIND_PATH_STATE) return;
    this.state = State.INITIAL_STATE;
    this.endPathStateEvent.trigger(null);
  }

  handleMouseReleased() {
    this.isWallPaintMode = false;
    this.startTileDragMode = false;
    this.goalTileDragMode = false;
  }

  async handleFindPathButtonClickedEvent() {
    this.state = State.FIND_PATH_STATE;
    
    let path;

    switch(this.pathAlgorithm){
      case PathAlgorithm.A_STAR:
        path = AStarPath.findPath(this.startTile!, this.goalTile!, this);
        break;
      case PathAlgorithm.DIJKSTRA:
        path = DijkstraPath.findPath(this.startTile!, this.goalTile!, this);
        break;
    }

    this.drawFinalPathEvent.trigger(await path);
  }

  handleResetWallsBtnClickedEvent() {
    this.grid.forEach(row => row.forEach(tile => tile.isWall = false));
  }

  handleAlgorithmSelectorChangedEvent(s: string) {
    switch(s){
      case 'a-star':
        this.pathAlgorithm = PathAlgorithm.A_STAR;
        break;
      case 'dijkstra':
        this.pathAlgorithm = PathAlgorithm.DIJKSTRA;
        break;
    }
  }

  handleDiagonalsCheckboxToggledEvent(includesDiagonals: boolean){
    this.includesDiagonals = includesDiagonals;
  }

  getTileAt(x: number, y: number): Tile | null {
    if (x < 0 || y < 0 || x >= this.gridSize || y >= this.gridSize) {
      return null;
    } else {
      return this.grid[y][x];
    }
  }

  getNeighbors(tile: Tile): Tile[] {
    const x = tile.x;
    const y = tile.y;
    const neighborsArr = new Array();

    neighborsArr.push(this.getTileAt(x, y - 1)); // top
    neighborsArr.push(this.getTileAt(x - 1, y)); // left
    neighborsArr.push(this.getTileAt(x + 1, y)); // right
    neighborsArr.push(this.getTileAt(x, y + 1)); // bottom

    if (this.includesDiagonals){
      neighborsArr.push(this.getTileAt(x - 1, y - 1)); // top left
      neighborsArr.push(this.getTileAt(x + 1, y - 1)); // top right
      neighborsArr.push(this.getTileAt(x - 1, y + 1)); // bottom left
      neighborsArr.push(this.getTileAt(x + 1, y + 1)); // bottom right
    }

    return neighborsArr.filter((t) => t !== null && !t.isWall).sort((a, b) => 0.5 - Math.random());
  }
}
