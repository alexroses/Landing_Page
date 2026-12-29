/** Vídeo de apresentação da abertura: botão grande sobre a capa. Sem JavaScript, ficam os controles do navegador. */
(function () {
  "use strict";
  var video = document.getElementById("anuncio");
  var botao = document.getElementById("tocar-anuncio");
  if (!video || !botao) return;
  function parado(sim) { botao.hidden = !sim; video.controls = !sim; }
  parado(true);
  function tocar() { if (video.paused) { parado(false); var p = video.play(); if (p) p.catch(function () { parado(true); }); } }
  botao.addEventListener("click", tocar);
  video.addEventListener("click", function () { if (!botao.hidden) tocar(); });
  video.addEventListener("ended", function () { video.load(); parado(true); });
})();
