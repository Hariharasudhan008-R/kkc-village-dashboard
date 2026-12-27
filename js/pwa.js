(() => {
  'use strict';

  const APK_DOWNLOAD_URL = 'https://example.com/app-release-signed.apk';
  let installPrompt = null;
  let updateInstallState = () => {};

  // Register as soon as this async head script executes, without waiting for page assets.
  if ('serviceWorker' in navigator && window.isSecureContext) {
    navigator.serviceWorker.register('/sw.js', { scope: '/' }).then(() => navigator.serviceWorker.ready)
      .then(registration => registration.active?.postMessage({ type: 'CACHE_PUBLIC_SHELL' }))
      .catch(error => console.warn('PWA service worker registration failed:', error));
  }

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installPrompt = event;
    updateInstallState();
  });

  window.addEventListener('appinstalled', () => {
    installPrompt = null;
    updateInstallState();
  });

  function initInstallUi() {
    const dialog = document.getElementById('installAppDialog');
    const openButton = document.getElementById('openInstallAppBtn');
    const installButton = document.getElementById('installAppBtn');
    const help = document.getElementById('installAppHelp');
    const downloadLink = document.getElementById('apkDownloadLink');

    if (downloadLink) downloadLink.href = APK_DOWNLOAD_URL;

    updateInstallState = function () {
      if (!installButton) return;
      const installed = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
      installButton.hidden = !installPrompt || installed;
      if (help) {
        help.textContent = installed
          ? 'The dashboard is running as an installed app.'
          : installPrompt
            ? 'Install directly in your browser or download the Android APK.'
            : 'To install from your browser, use its menu and look for “Install app” or “Add to Home Screen” if available.';
      }
    };

    openButton?.addEventListener('click', () => {
      updateInstallState();
      if (dialog && !dialog.open) dialog.showModal();
    });
    document.getElementById('closeInstallAppBtn')?.addEventListener('click', () => dialog?.close());
    installButton?.addEventListener('click', async () => {
      if (!installPrompt) return;
      const prompt = installPrompt;
      installPrompt = null;
      updateInstallState();
      try {
        await prompt.prompt();
        await prompt.userChoice;
      } catch {
        if (help) help.textContent = 'Use your browser menu to install the dashboard if available.';
      }
    });
    updateInstallState();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initInstallUi, { once: true });
  } else {
    initInstallUi();
  }
})();
