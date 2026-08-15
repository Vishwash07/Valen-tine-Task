const { loadScript, createPlayerStub } = require('./helpers/dom');

describe('YouTube IFrame API bootstrap', () => {
  afterEach(() => {
    delete global.YT;
    jest.restoreAllMocks();
  });

  test('injects the IFrame API script before the first existing script tag', () => {
    loadScript();

    const injected = Array.from(document.getElementsByTagName('script')).find(
      (script) => script.src === 'https://www.youtube.com/iframe_api'
    );

    expect(injected).toBeDefined();
    expect(injected.nextSibling.id).toBe('page-script');
  });

  test('onYouTubeIframeAPIReady builds the player with the configured video and handlers', () => {
    const api = loadScript();
    const player = createPlayerStub();
    const playerConstructor = jest.fn(() => player);
    global.YT = { Player: playerConstructor };

    api.onYouTubeIframeAPIReady();

    expect(playerConstructor).toHaveBeenCalledTimes(1);
    const [elementId, config] = playerConstructor.mock.calls[0];
    expect(elementId).toBe('youtube-player');
    expect(config.videoId).toBe('09R8_2nJtjg');
    expect(config.playerVars).toEqual({
      start: 40,
      controls: 0,
      autoplay: 1,
      mute: 1,
      rel: 0
    });
    expect(config.events.onReady).toBe(api.onPlayerReady);
    expect(config.events.onError).toBe(api.onPlayerError);
    expect(config.events.onStateChange).toBe(api.onPlayerStateChange);
  });

  test('onPlayerError logs the error code', () => {
    const api = loadScript();
    const log = jest.spyOn(console, 'log').mockImplementation(() => {});

    api.onPlayerError({ data: 150 });

    expect(log).toHaveBeenCalledWith('YouTube Player Error: ', 150);
  });

  test('onPlayerStateChange and onPlayerReady tolerate any event payload', () => {
    const api = loadScript();

    expect(() => api.onPlayerStateChange({ data: 1 })).not.toThrow();
    expect(() => api.onPlayerReady({ target: null })).not.toThrow();
  });
});
