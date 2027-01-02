import type { Container } from "@web/composition";

export interface ShownCouple {
  id: string;
  name: string;
  when: string;
  src: string | undefined;
}

/** Chỉ lấy ảnh bìa, tên và tháng cưới, không dẫn tới thiệp thật của cặp đôi (BR21). */
export async function shownCouples(c: Container): Promise<ShownCouple[]> {
  const rows = await c.invitations.listShowcase(c.agencyId);
  return Promise.all(
    rows.map(async (row) => {
      const cover = (await c.mediaStore.listByInvitation(row.id)).find((a) => a.id === row.coverAssetId);
      const file = cover && (cover.variants.find((v) => v.width >= 900) ?? cover.variants.at(-1)!);
      const [year, month] = row.weddingDate.split("-");
      return { id: row.id, name: row.coupleNames, when: `Tháng ${Number(month)}, ${year}`, src: file && `/media/${file.key}` };
    }),
  );
}

export function CoupleGrid({ couples }: { couples: ShownCouple[] }) {
  return (
    <div className="cps">
      {couples.map((x) => (
        <div key={x.id} data-showcase-id={x.id}>
          {x.src && <img src={x.src} alt="" loading="lazy" />}
          <b>{x.name}</b>
          <span className="muted">{x.when}</span>
        </div>
      ))}
    </div>
  );
}
