// Corrige restauração da posição de rolagem ao abrir uma ficha.
(() => {
  function init() {
    const dialog = document.getElementById('detailsDialog');
    if (!dialog || typeof dialog.showModal !== 'function') return;
    const original = dialog.showModal.bind(dialog);
    dialog.showModal = function () {
      original();
      const reset = () => {
        dialog.scrollTop = 0;
        const body = document.getElementById('detailsBody');
        if (body) body.scrollTop = 0;
      };
      reset();
      requestAnimationFrame(() => requestAnimationFrame(reset));
    };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true});
  else init();
})();
