// Error codes returned by the YouTube IFrame Player API.
var YT_ERROR_MESSAGES = {
  2: "Invalid video id or player parameter",
  5: "The video cannot be played in an HTML5 player",
  100: "The requested video was removed or made private",
  101: "The video owner does not allow embedded playback",
  150: "The video owner does not allow embedded playback"
};

var player;
var isYouTubeReady = false;

// Returns the element or throws, so a missing/renamed node is reported instead of
// producing an opaque "null" error later on.
function requireElementById(id) {
  var element = document.getElementById(id);
  if (!element) {
    throw new Error('Missing required element with id "' + id + '"');
  }
  return element;
}

function requireFirstElementByClass(className) {
  var element = document.getElementsByClassName(className)[0];
  if (!element) {
    throw new Error('Missing required element with class "' + className + '"');
  }
  return element;
}

function loadYouTubeApi() {
  var tag = document.createElement('script');
  tag.src = "https://www.youtube.com/iframe_api";
  tag.onerror = function () {
    console.error("Failed to load the YouTube IFrame Player API; music will be skipped.");
    isYouTubeReady = false;
    player = undefined;
  };

  var firstScriptTag = document.getElementsByTagName('script')[0];
  if (firstScriptTag && firstScriptTag.parentNode) {
    firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
  } else {
    (document.head || document.documentElement).appendChild(tag);
  }
}

loadYouTubeApi();

function onYouTubeIframeAPIReady() {
  if (typeof YT === "undefined" || !YT.Player) {
    console.error("YouTube API loaded but YT.Player is unavailable; music will be skipped.");
    return;
  }

  try {
    player = new YT.Player('youtube-player', {
      height: '100%',
      width: '100%',
      videoId: '09R8_2nJtjg', // Maroon 5 - Sugar
      playerVars: {
        'start': 40,
        'controls': 0,
        'autoplay': 1,
        'mute': 1, // Start muted to allow autoplay
        'rel': 0
      },
      events: {
        'onReady': onPlayerReady,
        'onError': onPlayerError,
        'onStateChange': onPlayerStateChange
      }
    });
  } catch (error) {
    console.error("Failed to create the YouTube player:", error);
    player = undefined;
    isYouTubeReady = false;
  }
}

function onPlayerReady(event) {
  isYouTubeReady = true;
}

function onPlayerStateChange(event) {
  // If unmuted and playing, great.
}

function onPlayerError(event) {
  var code = event && event.data;
  var reason = YT_ERROR_MESSAGES[code] || "Unknown player error";
  console.error("YouTube player error " + code + ": " + reason);

  // The player can no longer produce sound, so stop pretending it can.
  isYouTubeReady = false;
  hidePlayerContainer();
}

function hidePlayerContainer() {
  var container = document.getElementById('youtube-player-container');
  if (container) {
    container.style.display = 'none';
  }
}

// Music is a nice-to-have: report failures loudly but never break the proposal.
function tryPlayMusic() {
  if (!isYouTubeReady || !player) {
    console.warn("YouTube player is not ready; skipping music.");
    return;
  }

  var container = document.getElementById('youtube-player-container');
  if (container) {
    container.style.display = 'block';
  }

  try {
    player.unMute();
    player.playVideo();
  } catch (error) {
    console.error("Could not start playback (autoplay may be blocked, user interaction needed):", error);
    hidePlayerContainer();
  }
}

function playCheeringSound() {
  var audioElement = document.createElement("audio");
  audioElement.src = "./Minions Cheering.mp4";
  audioElement.preload = "auto";
  audioElement.addEventListener("error", function () {
    var mediaError = audioElement.error;
    console.error(
      "Failed to load cheering sound" + (mediaError ? " (code " + mediaError.code + ")" : "") + ": " + audioElement.src
    );
  });

  var playback = audioElement.play();
  if (playback && typeof playback.catch === "function") {
    playback.catch(function (error) {
      console.error("Cheering sound playback failed:", error);
    });
  }
}

function handleNoResponse() {
  const noButton = requireElementById("no-button");
  const image = requireFirstElementByClass("image");
  const question = requireElementById("question");
  const name = document.getElementById("name");

  let videoPlayed = false;
  const maxWidth = window.innerWidth - noButton.offsetWidth;
  const maxHeight = window.innerHeight - noButton.offsetHeight;

  // Set the button position to absolute
  noButton.style.position = "absolute";

  image.src = "gun.gif";

  // Generate random coordinates within the visible container
  const randomX = Math.max(0, Math.floor(Math.random() * maxWidth));
  const randomY = Math.max(0, Math.floor(Math.random() * maxHeight));

  // Apply the new coordinates to the button
  noButton.style.left = randomX + "px";
  noButton.style.top = randomY + "px";

  question.textContent =
    "Before choosing 'no', think about the vishwash that how much he loves you & surely he can't live without you";
  if (name) {
    name.style.display = "none";
  }

  // Add a mouseover event listener to the "No" button
  noButton.addEventListener("mouseover", () => {
    if (!videoPlayed) {
      tryPlayMusic();
      videoPlayed = true;
    }

    // Generate new random coordinates when the button is hovered
    const nextX = Math.max(0, Math.floor(Math.random() * maxWidth));
    const nextY = Math.max(0, Math.floor(Math.random() * maxHeight));

    noButton.style.zIndex = "100";
    // Apply new coordinates to the button, causing it to move
    noButton.style.left = nextX + "px";
    noButton.style.top = nextY + "px";
  });
}

function handleYesResponse() {
  const question = requireElementById("question");
  const image = requireFirstElementByClass("image");

  const removableIds = ["name", "no-button", "youtube-player-container", "yesButton"];
  removableIds.forEach(function (id) {
    const element = document.getElementById(id);
    if (element) {
      element.remove();
    }
  });

  if (player) {
    try {
      if (typeof player.stopVideo === "function") {
        player.stopVideo();
      }
      if (typeof player.destroy === "function") {
        player.destroy();
      }
    } catch (error) {
      console.error("Failed to tear down the YouTube player:", error);
    } finally {
      player = undefined;
      isYouTubeReady = false;
    }
  }

  playCheeringSound();

  question.textContent = "Yay my priness just said yes, Okay ! Now please open my snap";
  question.style.display = "block";
  question.style.fontStyle = "normal";
  image.src = "dance.gif";
}

function showMessage(response) {
  if (response !== "Yes" && response !== "No") {
    throw new Error('showMessage expected "Yes" or "No" but received: ' + JSON.stringify(response));
  }

  // Inline handlers discard thrown errors from the attribute context, so log
  // with context first and then rethrow to reach window.onerror.
  try {
    if (response === "No") {
      handleNoResponse();
    } else {
      handleYesResponse();
    }
  } catch (error) {
    console.error('Failed to handle the "' + response + '" response:', error);
    throw error;
  }
}
