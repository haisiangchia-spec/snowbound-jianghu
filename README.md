# Swords of the Snowbound Jianghu

Unofficial, noncommercial fan-game prototype inspired by Sword Snow Stride and the turn-based mechanics of Shogun Showdown. Not affiliated with their rights holders. Some encounter parameters, probabilities, prices and prerequisites are provisional.

## Play
Serve this directory with a static HTTP server (for example `python -m http.server 8000`) and open `http://localhost:8000/`. No build step or backend required. Saves are browser-local; clearing site data deletes them.

## GitHub Pages
Upload the contents of this directory to the root of a dedicated repository's main branch. In Settings > Pages choose Deploy from a branch, main, / (root), then Save. The .nojekyll file enables direct static publishing. Verify the published page and reload an active run to test native localStorage.

Release candidate 10C: 558 automated tests passed on the full source archive. Hosted persistence is not yet verified. Artificial progression tests demonstrate accessibility, not natural victories or exact mechanical fidelity.
