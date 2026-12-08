class GameLoop {
  constructor(game) {
    const step = 1000 / 60;
    let previous;
    let backlog = 0;
    const frame = timestamp => {
      backlog += Math.min(timestamp - (previous ?? timestamp), 100);
      previous = timestamp;
      while (backlog >= step) {
        if (game.screen === 'play') game.renderer.capture(game);
        game.update();
        backlog -= step;
      }
      game.render(backlog / step, timestamp);
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
}
