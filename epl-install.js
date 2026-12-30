(() => {
  'use strict';
  let pendingPrompt = null;
  let installed = false;
  const isStandalone = () => installed || window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const buttons = () => Array.from(document.querySelectorAll('[data-epl-install]'));
  const refresh = () => buttons().forEach(button => { button.hidden = isStandalone(); });
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    pendingPrompt = event;
    refresh();
  });
  window.addEventListener('appinstalled', () => {
    installed = true;
    pendingPrompt = null;
    refresh();
  });
  function showHelp() {
    let dialog = document.getElementById('epl-install-help');
    if (!dialog) {
      dialog = document.createElement('dialog');
      dialog.id = 'epl-install-help';
      dialog.className = 'epl-install-dialog';
      dialog.setAttribute('aria-labelledby', 'epl-install-title');
      dialog.innerHTML = `<h2 id="epl-install-title">EPL als App auf deinem Gerät</h2>
        <p><strong>Windows &amp; Mac:</strong> In Chrome oder Edge im Browsermenü «App installieren» oder «Diese Seite als App installieren» wählen. Am Mac in Safari: «Ablage → Zum Dock hinzufügen», sofern angeboten.</p>
        <p><strong>Android:</strong> In Chrome auf die drei Punkte tippen und «App installieren» oder «Zum Startbildschirm hinzufügen» wählen.</p>
        <p><strong>iPhone &amp; iPad:</strong> In Safari auf Teilen und dann «Zum Home-Bildschirm» tippen.</p>
        <p>Die Library bleibt geschützt. Dein normaler Mitgliederzugang und eine Internetverbindung werden weiterhin benötigt.</p>
        <button type="button" class="epl-install-close">Verstanden</button>`;
      dialog.querySelector('button').addEventListener('click', () => dialog.close());
      document.body.append(dialog);
    }
    if (typeof dialog.showModal === 'function') { if (!dialog.open) dialog.showModal(); }
    else { dialog.setAttribute('open', ''); }
  }
  async function install() {
    if (isStandalone()) return;
    const candidate = pendingPrompt;
    if (!candidate) { showHelp(); return; }
    pendingPrompt = null;
    try {
      await candidate.prompt();
      const result = await candidate.userChoice;
      if (result && result.outcome === 'accepted') { installed = true; refresh(); }
    } catch (_) { showHelp(); }
  }
  buttons().forEach(button => button.addEventListener('click', install));
  refresh();
})();
