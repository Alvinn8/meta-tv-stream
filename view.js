const video = document.getElementById('stream');
const debug = document.getElementById('debug');

function updateObjectFit() {
  const url = new URL(window.location.href);
  video.style.objectFit = url.searchParams.get('fit') || 'contain';
}
updateObjectFit();

let lastDebugReset;
function updateDebug(message) {
  debug.style.display = 'block';
  debug.textContent = message;
  console.log(message);
  if (lastDebugReset) {
    clearTimeout(lastDebugReset);
  }
  lastDebugReset = setTimeout(() => {
    debug.style.display = 'none';
  }, 3000);
}

function startViewing() {
  const peer = new Peer();

  function tryCall() {
    updateDebug('Attempting to call broadcaster...');
    
    // Create a simple dummy stream - PeerJS requires this for the call
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    const dummyStream = canvas.captureStream();
    
    let call = peer.call('meta-tv-stream-87182481', dummyStream);
    
    if (!call) {
      updateDebug('Call failed to initiate, retrying in 1 second...');
      setTimeout(tryCall, 1000);
      return;
    }
    
    updateDebug('Call initiated successfully, waiting for stream...');

    let hasStream = false;
    call.on('stream', remoteStream => {
      hasStream = true;
      updateDebug(`Stream received! Tracks: ${remoteStream.getTracks().length}`);
      video.srcObject = remoteStream;
      
      // Ensure video plays
      video.play().then(() => {
        updateDebug('Video playing successfully!');
      }).catch(err => {
        updateDebug('Error playing video: ' + err.message);
      });
    });

    setTimeout(() => {
      if (!hasStream) {
        updateDebug('No stream received within 5 seconds, retrying...');
        call.close();
        call = null;
        setTimeout(tryCall, 1000);
      }
    }, 5_000);
    
    call.on('error', (err) => {
      updateDebug('Call error: ' + err.message);
      call.close();
      call = null;
      setTimeout(tryCall, 1000);
    });
    
    call.on('close', () => {
      updateDebug('Call closed, retrying...');
      call = null;
      setTimeout(tryCall, 1000);
    });
  }

  peer.on('open', (id) => {
    updateDebug(`Peer opened with ID: ${id}`);
    // Wait a moment before trying to call
    setTimeout(tryCall, 500);
  });

  peer.on('error', (err) => {
    updateDebug('Peer error: ' + err.message);
    call = null;
    setTimeout(tryCall, 1000);
  });
}

window.addEventListener('DOMContentLoaded', startViewing);
