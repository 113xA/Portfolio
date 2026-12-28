# Pac-Man that plays itself

A neural network learns the game by watching an expert play. It may not walk into walls; everything else it works out from 30,611 moves of the expert.

## What it sees

The maze becomes an image with Pac-Man always in the middle, in seven layers: walls, dots, ghosts and the direction of each ghost. Two dangers that look alike then look alike to the network too, wherever they happen.

## How it learns

For each position it guesses the move of the expert, and each mistake corrects it a little. Half of the positions are mirrored, which doubles the examples for free. One round goes through all of them once.

## How I test it

67 of the 450 mazes are kept apart. The network never trains on them, so it cannot know them by heart. The games shown here take place in one of these mazes.

## Where it stops

It copies nine moves out of ten, and still loses two games out of three. With one ghost it wins 17 games out of 30, with two only 5 out of 37: one wrong move is enough. It copies the expert without knowing why a move is good. The next step would be to let it learn from its own games.

- **Made for**: Artificial intelligence course, University of Liège

- **Made with**: Python, PyTorch

- **Method**: Imitation learning with a convolutional network

- **The game**: Pac-Man projects of UC Berkeley, ai.berkeley.edu

## Other projects

- [Bird Journal](https://113xa.net/bird-journal): I made this life list for Birding with Nora, a bird photographer. It runs on Android and iOS. A sighting takes three taps, and the journal never leaves the phone unless it is exported.
- [Assolement](https://113xa.net/assolement): What should an 80-hectare family farm sow over three years? A linear programme decides, and it shows what a healthy rotation costs: 4.8% of the margin.
- [EventChecker](https://113xa.net/eventchecker): A Chrome extension that ticks off Google Calendar events and saves the tick in the event itself. It is still in progress.
- [Axiom mask](https://113xa.net/axiom-mask): I drew this mask in OpenSCAD to play in as Axiom. The slots run from the chin to the forehead, so the decks stay in sight when I look down.
- [autotag](https://113xa.net/autotag): A desktop app that cleans the file names, tags and covers of a DJ’s music library. Every change is reviewed before it is written.
- [This device](https://113xa.net/this-device): I wanted a portfolio that you open instead of read. Each part of the device holds one part of my life, and the 3D is drawn live while you look.

I am looking for an internship abroad in AI, summer 2028. [About me](https://113xa.net/about)

[Alexandre Verrechia](https://113xa.net/) / [Code projects](https://113xa.net/code)

---
Original page: https://113xa.net/pacman
