// script.js
document.addEventListener('DOMContentLoaded', () => {
  const acceptBtn = document.getElementById('acceptBtn');
  const declineBtn = document.getElementById('declineBtn');
  const privacyLink = document.getElementById('privacyLink');
  const modal = document.getElementById('cookieModal');

  const videoContainer = document.getElementById('videoContainer');
  const video = document.getElementById('scareVideo');
  const flash = document.getElementById('flash');

  // Buttons all trigger the same "scare": flash -> fullscreen -> play video
  [acceptBtn, declineBtn, privacyLink].forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      startScareSequence();
    });
  });

  async function startScareSequence() {
    // hide modal immediately
    modal.style.display = 'none';

    // show container
    videoContainer.classList.add('active');
    videoContainer.setAttribute('aria-hidden', 'false');

    // short flash sequence: white -> black -> then play
    await runFlashSequence();

    // request fullscreen on the video container (preferred) or the video element
    try {
      if (videoContainer.requestFullscreen) {
        await videoContainer.requestFullscreen();
      } else if (videoContainer.webkitRequestFullscreen) {
        await videoContainer.webkitRequestFullscreen();
      } else if (videoContainer.msRequestFullscreen) {
        await videoContainer.msRequestFullscreen();
      }
    } catch (err) {
      // Fullscreen may fail in some contexts; continue to play video anyway
      console.warn('Fullscreen request failed:', err);
    }

    // try to play the video
    try {
      // set currentTime to 0 for repeatable play
      video.currentTime = 0;
      await video.play();
    } catch(playErr) {
      console.warn('Video play failed (autoplay policy?):', playErr);
    }

    // if video ends, exit fullscreen and hide container
    video.onended = () => cleanup();
    // allow click to dismiss as well
    videoContainer.addEventListener('click', cleanup, { once: true });
  }

  function cleanup() {
    // exit fullscreen if active
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(()=>{});
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen && document.webkitExitFullscreen();
      }
    }

    // pause and reset the video
    video.pause();
    try { video.currentTime = 0; } catch(e){}

    // hide container and show modal again (optional: remove if you don't want modal back)
    videoContainer.classList.remove('active');
    videoContainer.setAttribute('aria-hidden', 'true');
    // optional: don't show modal again; comment/uncomment as you wish:
    // modal.style.display = 'flex';
  }

  function runFlashSequence() {
    return new Promise((resolve) => {
      // Make a quick white flash then black flash using fade in/out
      flash.style.transition = 'none';
      flash.style.background = 'white';
      flash.style.opacity = '1';

      // step 1: white full (100ms), then fade out (80ms) -> black full (70ms), fade out -> resolve
      setTimeout(() => {
        flash.style.transition = 'opacity 120ms linear';
        flash.style.opacity = '0';

        setTimeout(() => {
          flash.style.transition = 'none';
          flash.style.background = 'black';
          flash.style.opacity = '1';

          setTimeout(() => {
            flash.style.transition = 'opacity 120ms linear';
            flash.style.opacity = '0';

            // wait final fade out
            setTimeout(() => {
              // ensure hidden
              flash.style.opacity = '0';
              resolve();
            }, 140);
          }, 80);
        }, 140);
      }, 120);
    });
  }
});
