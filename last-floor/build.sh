#!/bin/sh
# shots.js = the approved hook shots + the shared kit + the rest of the film
cd "$(dirname "$0")" && cat parts/0*.js > shots.js
