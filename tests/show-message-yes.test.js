const { loadScript, loadScriptWithReadyPlayer } = require('./helpers/dom');

const YES_MESSAGE = 'Yay my priness just said yes, Okay ! Now please open my snap';

describe("showMessage('Yes')", () => {
  let play;

  beforeEach(() => {
    play = jest
      .spyOn(window.HTMLMediaElement.prototype, 'play')
      .mockImplementation(() => Promise.resolve());
  });

  afterEach(() => {
    delete global.YT;
    jest.restoreAllMocks();
  });

  test('removes the name, both buttons and the player container', () => {
    const { api } = loadScriptWithReadyPlayer();

    api.showMessage('Yes');

    expect(document.getElementById('name')).toBeNull();
    expect(document.getElementById('no-button')).toBeNull();
    expect(document.getElementById('yesButton')).toBeNull();
    expect(document.getElementById('youtube-player-container')).toBeNull();
  });

  test('stops and destroys the YouTube player', () => {
    const { api, player } = loadScriptWithReadyPlayer();

    api.showMessage('Yes');

    expect(player.stopVideo).toHaveBeenCalledTimes(1);
    expect(player.destroy).toHaveBeenCalledTimes(1);
  });

  test('works when no player was ever created', () => {
    const api = loadScript();

    expect(() => api.showMessage('Yes')).not.toThrow();
    expect(document.getElementById('yesButton')).toBeNull();
  });

  test('plays the cheering clip from a preloaded audio element', () => {
    const { api } = loadScriptWithReadyPlayer();

    api.showMessage('Yes');

    expect(play).toHaveBeenCalledTimes(1);
    const audio = play.mock.instances[0];
    expect(audio.getAttribute('src')).toBe('./Minions Cheering.mp4');
    expect(audio.preload).toBe('auto');
  });

  test('logs instead of rejecting when audio playback fails', async () => {
    const failure = new Error('not allowed');
    play.mockImplementation(() => Promise.reject(failure));
    const error = jest.spyOn(console, 'error').mockImplementation(() => {});
    const { api } = loadScriptWithReadyPlayer();

    api.showMessage('Yes');
    await Promise.resolve();

    expect(error).toHaveBeenCalledWith('Audio playback failed:', failure);
  });

  test('shows the celebration message and the dancing gif', () => {
    const { api } = loadScriptWithReadyPlayer();

    api.showMessage('Yes');

    const question = document.getElementById('question');
    expect(question.textContent).toBe(YES_MESSAGE);
    expect(question.style.display).toBe('block');
    expect(question.style.fontStyle).toBe('normal');
    expect(document.getElementsByClassName('image')[0].getAttribute('src')).toBe('dance.gif');
  });
});
