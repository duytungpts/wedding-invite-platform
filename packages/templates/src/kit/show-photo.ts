import { layerTops } from "./layers";

/** Cuộn thiệp tới một ảnh. Ảnh trong lớp chồng và dải ngang không nằm ở chỗ nhìn thấy nên phải tính riêng. */
export function showPhoto(id: string): void {
  const figure = document.querySelector(`#card img[data-id="${CSS.escape(id)}"]`)?.closest("figure");
  if (!figure) return;
  const go = (top: number) => scrollTo({ top, behavior: "smooth" });

  const layer = figure.closest("[data-layer]");
  if (layer) return go(layerTops(document).find((l) => l.e === layer)!.top);

  const strip = figure.closest<HTMLElement>("[data-strip]");
  const scene = strip?.closest<HTMLElement>("[data-pin]");
  const extra = parseFloat(scene?.style.getPropertyValue("--ex") ?? "");
  if (strip && scene && extra > 0) {
    const middle = figure.offsetLeft + figure.offsetWidth / 2 - strip.parentElement!.clientWidth / 2;
    const t = Math.max(0, Math.min(1, middle / extra));
    return go(scene.getBoundingClientRect().top + scrollY + t * (scene.offsetHeight - scene.firstElementChild!.clientHeight));
  }
  figure.scrollIntoView({ block: "center", inline: "center", behavior: "smooth" });
}
