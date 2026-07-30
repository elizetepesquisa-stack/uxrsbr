/* Alterna o menu mobile no cabeçalho. Compartilhado por todas as páginas. */
(function(){
  "use strict";
  const toggle = document.getElementById("navToggle");
  const links  = document.getElementById("navLinks");
  if (!toggle || !links) return;

  toggle.addEventListener("click", () => {
    links.classList.toggle("open");
  });
})();
