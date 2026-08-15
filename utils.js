// Shared DOM helpers used across the page interactions.

function byId(id) {
  return document.getElementById(id);
}

function setMainImage(src) {
  const image = document.getElementsByClassName("image")[0];
  if (image) {
    image.src = src;
  }
}

function removeById(...ids) {
  ids.forEach((id) => {
    const element = byId(id);
    if (element) {
      element.remove();
    }
  });
}

function randomPositionWithin(element) {
  const maxWidth = window.innerWidth - element.offsetWidth;
  const maxHeight = window.innerHeight - element.offsetHeight;
  return {
    x: Math.max(0, Math.floor(Math.random() * maxWidth)),
    y: Math.max(0, Math.floor(Math.random() * maxHeight))
  };
}

function moveToRandomPosition(element) {
  const { x, y } = randomPositionWithin(element);
  element.style.position = "absolute";
  element.style.left = x + "px";
  element.style.top = y + "px";
}

function playAudio(src) {
  const audioElement = document.createElement("audio");
  audioElement.src = src;
  audioElement.preload = "auto";
  return audioElement.play()
    .catch((e) => console.error("Audio playback failed:", e));
}
