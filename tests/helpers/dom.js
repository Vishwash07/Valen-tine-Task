const PAGE_MARKUP = `
  <div class="container">
    <div class="Mainprompt">
      <img class="image" src="catflower.jpg">
      <h1 class="hh" id="name">Hey My Cutie Girl!</h1>
      <p class="pp" id="question">Will you be my forever?</p>
      <div class="buttons">
        <button id="no-button">No</button>
        <button id="yesButton">Yes</button>
      </div>
      <div id="youtube-player-container">
        <div id="youtube-player"></div>
      </div>
    </div>
  </div>
  <script id="page-script"></script>
`;

function renderPage() {
  document.body.innerHTML = PAGE_MARKUP;
}

// script.js runs its YouTube API bootstrap at load time, so the page must be
// rendered before it is required, and each test needs its own module instance.
function loadScript() {
  renderPage();
  let api;
  jest.isolateModules(() => {
    api = require('../../script.js');
  });
  return api;
}

function createPlayerStub() {
  return {
    unMute: jest.fn(),
    playVideo: jest.fn(),
    stopVideo: jest.fn(),
    destroy: jest.fn()
  };
}

// Drives script.js into the state it reaches in the browser once the YouTube
// IFrame API has loaded and the player has fired onReady.
function loadScriptWithReadyPlayer(player = createPlayerStub()) {
  const api = loadScript();
  const playerConstructor = jest.fn(() => player);
  global.YT = { Player: playerConstructor };
  api.onYouTubeIframeAPIReady();
  api.onPlayerReady({ target: player });
  return { api, player, playerConstructor };
}

module.exports = { renderPage, loadScript, loadScriptWithReadyPlayer, createPlayerStub };
