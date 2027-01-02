/** Vị trí thật của từng lớp chồng. Lớp đang dính ở đỉnh màn hình nên không đo thẳng được, phải cộng dồn chiều cao. */
export function layerTops(root: ParentNode): { e: HTMLElement; top: number }[] {
  const layers = [...root.querySelectorAll<HTMLElement>("[data-layer]")];
  let top = layers.length ? layers[0]!.parentElement!.getBoundingClientRect().top + scrollY : 0;
  return layers.map((e, i) => {
    if (i) top += parseFloat(getComputedStyle(e).marginTop);
    const at = { e, top };
    top += e.offsetHeight;
    return at;
  });
}
