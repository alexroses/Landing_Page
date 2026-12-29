/**
 * Vídeos tutoriais: abre o vídeo numa janela da própria página. O YouTube só é chamado depois do toque
 * (ver a política de privacidade). Sem JavaScript, o link abre o YouTube em outra aba.
 */
(function () {
  "use strict";
  var YOUTUBE = "https://www.youtube-nocookie.com";

  // Desliga a legenda automática do YouTube, que cobre a do próprio vídeo. Só nos primeiros segundos:
  // depois, quem quiser liga no botão CC. Igual a web/src/lib/videoYoutube.ts.
  function semLegendaAutomatica(quadro) {
    var inicio = 0;
    function mandar(o) { if (quadro.contentWindow) quadro.contentWindow.postMessage(JSON.stringify(o), YOUTUBE); }
    function ouvir(e) {
      if (e.source !== quadro.contentWindow || e.origin !== YOUTUBE || typeof e.data !== "string") return;
      var d;
      try { d = JSON.parse(e.data); } catch (_) { return; }
      var tocando = !!d.info && d.info.playerState === 1;
      if (tocando && !inicio) inicio = Date.now();
      if (inicio && Date.now() - inicio > 3000) return window.removeEventListener("message", ouvir);
      if (tocando || d.event === "onReady" || d.event === "apiInfoDelivery") mandar({ event: "command", func: "unloadModule", args: ["captions"] });
    }
    window.addEventListener("message", ouvir);
    quadro.addEventListener("load", function () { mandar({ event: "listening", id: 1, channel: "widget" }); });
    return function () { window.removeEventListener("message", ouvir); };
  }

  document.addEventListener("click", function (e) {
    var link = e.target instanceof Element ? e.target.closest("a[data-video]") : null;
    if (!link || e.ctrlKey || e.metaKey || e.shiftKey || typeof HTMLDialogElement !== "function") return;
    e.preventDefault();
    var janela = document.createElement("dialog");
    janela.className = "janela-video";
    var titulo = link.getAttribute("data-titulo") || "Vídeo";
    janela.setAttribute("aria-label", titulo);
    var topo = document.createElement("div");
    var nome = document.createElement("strong");
    nome.textContent = titulo;
    var fechar = document.createElement("button");
    fechar.type = "button";
    fechar.className = "botao botao--claro botao--p";
    fechar.textContent = "Fechar";
    topo.append(nome, fechar);
    var quadro = document.createElement("iframe");
    quadro.src = YOUTUBE + "/embed/" + encodeURIComponent(link.getAttribute("data-video")) + "?autoplay=1&rel=0&playsinline=1&enablejsapi=1&origin=" + encodeURIComponent(location.origin);
    quadro.title = titulo;
    quadro.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture";
    quadro.allowFullscreen = true;
    var encerrar = semLegendaAutomatica(quadro);
    janela.append(topo, quadro);
    fechar.addEventListener("click", function () { janela.close(); });
    janela.addEventListener("click", function (ev) { if (ev.target === janela) janela.close(); });
    janela.addEventListener("close", function () { encerrar(); janela.remove(); });
    document.body.append(janela);
    janela.showModal();
  });
})();
