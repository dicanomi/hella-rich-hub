(() => {
  'use strict';
  const button = document.getElementById('clear-saved-bag');
  const status = document.getElementById('storage-status');
  button.addEventListener('click', () => {
    try {
      localStorage.removeItem('hella-rich-clothing-demo-bag-v1');
      status.textContent = 'Saved bag cleared from this browser. Submitted requests are unchanged.';
    } catch {
      status.textContent = 'Browser storage is unavailable. You can clear site data in your browser settings.';
    }
  });
})();
