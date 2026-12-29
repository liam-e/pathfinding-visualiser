# Pathfinding visualiser

Draw walls on a grid, drag the start and goal, and watch A\* or Dijkstra's algorithm look for the shortest path. It is
written in TypeScript and SVG, with no frameworks or libraries.

![A* searches around two walls, then draws the shortest path from the start to the goal](demo.gif)

Both algorithms find a path of the same length, but A\* looks in fewer places, because it also estimates the distance
left to the goal. On the empty starting grid without diagonals, A\* searches about 50 tiles and Dijkstra almost 280.

## Try it

You need Node.js and Python 3.

```sh
git clone https://github.com/liam-e/pathfinding-visualiser.git
cd pathfinding-visualiser
npm install
npm start
```

Then open http://localhost:8080.

- **Draw walls** by holding the mouse button down on the grid.
- **Move the start (green) or goal (red)** by dragging it.
- **Diagonals** lets the path cut corners. A diagonal step counts as √2 units.

## How it works

The code follows the Model-View-Controller pattern, joined by a small publish-subscribe class (`src/event.ts`):

| File | What it does |
| --- | --- |
| `src/model.ts`, `src/tile.ts` | The grid, the walls, the settings, and what a click or drag does |
| `src/view.ts` | Draws the SVG, animates the search and reports mouse events |
| `src/controller.ts` | Connects the events of one to the other |
| `src/astarpath.ts`, `src/dijkstrapath.ts` | The algorithms, which share `src/path.ts` |

The whole search runs at once. Each step is put in a queue, and the view plays the queue back at 40 tiles a second.

The model decides what a click or drag does, and announces the result. The view reads the grid and the path's length from
the model, but never changes it.

## Ideas

- Change the grid size
- Show the computation time
- Adjust the animation speed
- Add more algorithms, and a maze generator

## Licence

[MIT](LICENSE)
