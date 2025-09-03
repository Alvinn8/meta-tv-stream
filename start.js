
const preview = document.getElementById('preview');
const viewUrlInput = document.getElementById('view-url');
const startStreamButton = document.getElementById('start-stream');
const objectFitSelect = document.getElementById('object-fit');

startStreamButton.addEventListener('click', startStream);

async function startStream() {
  try {
    const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });
    preview.srcObject = stream;
    console.log('Display media captured successfully');

    const peer = new Peer('meta-tv-stream-87182481');

    peer.on('open', id => {
      console.log('Broadcaster peer opened with ID:', id);
    });

    peer.on('connection', conn => {
      console.log('Data connection received');
    });

    peer.on('call', call => {
      console.log('Incoming call received, answering with stream');
      call.answer(stream);
      call.on('close', () => {
        console.log('Call closed');
      });
    });

    peer.on('error', (err) => {
      console.error('Peer error:', err);
    });

    // Handle stream ending
    stream.getVideoTracks()[0].addEventListener('ended', () => {
      console.log('Screen sharing ended');
    });

  } catch (error) {
    console.error('Error starting stream:', error);
  }
  startStreamButton.remove();
}

objectFitSelect.addEventListener('change', updateObjectFit);

function updateObjectFit() {
  const selectedFit = objectFitSelect.value;
  preview.style.objectFit = selectedFit;
  viewUrlInput.value = location.href.replace('start.html', 'view.html') + '?fit=' + selectedFit;
}
updateObjectFit();
