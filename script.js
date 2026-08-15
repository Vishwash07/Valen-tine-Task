// Load YouTube IFrame Player API code asynchronously.
var tag = document.createElement('script');
tag.src = "https://www.youtube.com/iframe_api";
var firstScriptTag = document.getElementsByTagName('script')[0];
firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

var player;
var isYouTubeReady = false;

function onYouTubeIframeAPIReady() {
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
}

function onPlayerReady(event) {
  isYouTubeReady = true;
}

function onPlayerStateChange(event) {
  // If unmuted and playing, great. 
}

function onPlayerError(event) {
  console.log("YouTube Player Error: ", event.data);
}

function showMessage(response) {
  let videoPlayed = false;
  if (response === "No") {
    const noButton = byId("no-button");

    setMainImage("gun.gif");
    moveToRandomPosition(noButton);

    // Update text content and hide the name message
    byId("question").textContent =
      "Before choosing 'no', think about the vishwash that how much he loves you & surely he can't live without you";
    byId("name").style.display = "none";

    // Add a mouseover event listener to the "No" button
    noButton.addEventListener("mouseover", () => {
      if (!videoPlayed) {
        if (isYouTubeReady && player) {
          byId('youtube-player-container').style.display = 'block';
          try {
            player.unMute();
            player.playVideo();
          } catch (e) {
            console.log("Autoplay blocked, user interaction needed");
          }
        }

        // Set the flag to true after playing the video
        videoPlayed = true;
      }

      noButton.style.zIndex = "100";
      // Move the button away from the cursor
      moveToRandomPosition(noButton);
    });
  }

  if (response === "Yes") {
    // Remove the name message, the "No" button and the video player
    removeById("name", "no-button", "youtube-player-container");

    if (player && player.stopVideo) {
      player.stopVideo();
      player.destroy();
    }

    playAudio("./Minions Cheering.mp4");

    // Update the text content, display the message, and change the image to "dance.gif"
    const yesMessage = byId("question");
    yesMessage.textContent = "Yay my priness just said yes, Okay ! Now please open my snap";
    yesMessage.style.display = "block";
    yesMessage.style.fontStyle = "normal";
    setMainImage("dance.gif");

    removeById("yesButton");
  }

}
