const { loadScript, loadScriptWithReadyPlayer, createPlayerStub } = require('./helpers/dom');

const NO_MESSAGE =
  "Before choosing 'no', think about the vishwash that how much he loves you & surely he can't live without you";

describe("showMessage('No')", () => {
  afterEach(() => {
    delete global.YT;
    jest.restoreAllMocks();
  });

  test('moves the No button to a random absolute position inside the viewport', () => {
    const { api } = loadScriptWithReadyPlayer();
    jest.spyOn(Math, 'random').mockReturnValue(0.5);
    window.innerWidth = 800;
    window.innerHeight = 600;

    api.showMessage('No');

    const noButton = document.getElementById('no-button');
    expect(noButton.style.position).toBe('absolute');
    expect(noButton.style.left).toBe('400px');
    expect(noButton.style.top).toBe('300px');
  });

  test('never positions the button at negative coordinates', () => {
    const { api } = loadScriptWithReadyPlayer();
    jest.spyOn(Math, 'random').mockReturnValue(0.99);
    window.innerWidth = -50;
    window.innerHeight = -50;

    api.showMessage('No');

    const noButton = document.getElementById('no-button');
    expect(noButton.style.left).toBe('0px');
    expect(noButton.style.top).toBe('0px');
  });

  test('swaps in the gun gif, updates the question and hides the name', () => {
    const { api } = loadScriptWithReadyPlayer();

    api.showMessage('No');

    expect(document.getElementsByClassName('image')[0].getAttribute('src')).toBe('gun.gif');
    expect(document.getElementById('question').textContent).toBe(NO_MESSAGE);
    expect(document.getElementById('name').style.display).toBe('none');
  });

  test('hovering the No button reveals the player and starts playback once', () => {
    const { api, player } = loadScriptWithReadyPlayer();
    api.showMessage('No');
    const noButton = document.getElementById('no-button');

    noButton.dispatchEvent(new window.MouseEvent('mouseover'));
    noButton.dispatchEvent(new window.MouseEvent('mouseover'));

    expect(document.getElementById('youtube-player-container').style.display).toBe('block');
    expect(player.unMute).toHaveBeenCalledTimes(1);
    expect(player.playVideo).toHaveBeenCalledTimes(1);
  });

  test('hovering the No button relocates it and lifts it above the page', () => {
    const { api } = loadScriptWithReadyPlayer();
    window.innerWidth = 1000;
    window.innerHeight = 500;
    api.showMessage('No');
    const noButton = document.getElementById('no-button');

    jest.spyOn(Math, 'random').mockReturnValue(0.25);
    noButton.dispatchEvent(new window.MouseEvent('mouseover'));

    expect(noButton.style.zIndex).toBe('100');
    expect(noButton.style.left).toBe('250px');
    expect(noButton.style.top).toBe('125px');
  });

  test('hovering does nothing to the player while the API has not signalled ready', () => {
    const api = loadScript();
    const player = createPlayerStub();
    global.YT = { Player: jest.fn(() => player) };
    api.onYouTubeIframeAPIReady();
    api.showMessage('No');

    document.getElementById('no-button').dispatchEvent(new window.MouseEvent('mouseover'));

    expect(document.getElementById('youtube-player-container').style.display).toBe('');
    expect(player.playVideo).not.toHaveBeenCalled();
  });

  test('blocked autoplay is caught and logged instead of thrown', () => {
    const player = createPlayerStub();
    player.playVideo.mockImplementation(() => {
      throw new Error('blocked');
    });
    const { api } = loadScriptWithReadyPlayer(player);
    const log = jest.spyOn(console, 'log').mockImplementation(() => {});
    api.showMessage('No');

    expect(() =>
      document.getElementById('no-button').dispatchEvent(new window.MouseEvent('mouseover'))
    ).not.toThrow();
    expect(log).toHaveBeenCalledWith('Autoplay blocked, user interaction needed');
  });

  test('an unrecognised response leaves the page untouched', () => {
    const { api } = loadScriptWithReadyPlayer();
    const markupBefore = document.body.innerHTML;

    api.showMessage('Maybe');

    expect(document.body.innerHTML).toBe(markupBefore);
  });
});
