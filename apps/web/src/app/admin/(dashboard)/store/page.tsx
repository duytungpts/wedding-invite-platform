import Link from "next/link";
import type { StoreItem } from "@web/adapters/template-store";
import { StoreButton } from "@web/components/admin/store-button";
import { TemplateTabs } from "@web/components/admin/template-tabs";
import { getContainer } from "@web/composition";
import { money, openStore } from "@web/lib/template-store";

const PLAN_NAMES = { basic: "Basic", pro: "Pro", ultra: "Ultra" };

export default async function StorePage({ searchParams }: { searchParams: Promise<{ bo?: string }> }) {
  const [{ bo }, store] = await Promise.all([searchParams, openStore(getContainer())]);
  return (
    <div className="adm">
      <h1 style={{ marginBottom: 14 }}>Mẫu thiệp</h1>
      <TemplateTabs tab="store" />
      {"error" in store ? (
        <div className="empty">
          <h2>Chưa mở được kho mẫu</h2>
          <p>{store.error} Mẫu bạn đang có vẫn dùng bình thường.</p>
          <a className="btn" href="/admin/store">
            Thử lại
          </a>
        </div>
      ) : (
        <Store {...store} collection={store.view.collections.find((c) => c === bo)} />
      )}
    </div>
  );
}

function Store({ view, items, collection }: Extract<Awaited<ReturnType<typeof openStore>>, { items: unknown }> & { collection: string | undefined }) {
  const list = items.filter((i) => !collection || i.collections.includes(collection));
  return (
    <>
      <p className="muted" style={{ marginBottom: 16 }}>
        Mẫu mua một lần, dùng mãi khi site còn hạn.{" "}
        {view.giftsPerYear > 0 && (view.giftsLeft > 0 ? `Bạn còn ${view.giftsLeft} lượt chọn mẫu tặng trong năm.` : "Bạn đã dùng hết lượt chọn mẫu tặng trong năm.")}
      </p>
      {view.collections.length > 0 && (
        <nav className="chips" aria-label="Bộ sưu tập">
          {[undefined, ...view.collections].map((c) => (
            <Link key={c ?? ""} className="sm" href={c ? `/admin/store?bo=${encodeURIComponent(c)}` : "/admin/store"} aria-current={c === collection ? "page" : undefined}>
              {c ?? "Tất cả"}
            </Link>
          ))}
        </nav>
      )}
      {list.length > 0 ? (
        <div className="mine">
          {list.map((i) => (
            <div key={i.id} data-template-id={i.id}>
              <span className="pic">
                <img src={`/templates/${i.id}.jpg`} alt="" />
              </span>
              <h2>{i.name}</h2>
              {i.collections.length > 0 && <p className="muted small">{i.collections.join(", ")}</p>}
              <a className="link" href={`/xem-mau/${i.id}`}>
                Xem thử
              </a>
              <Offer item={i} gifts={view.giftsLeft} />
            </div>
          ))}
        </div>
      ) : (
        <div className="empty">
          <h2>Chưa có mẫu mới</h2>
          <p>{collection ? "Bộ sưu tập này chưa có mẫu nào bạn chưa có." : "Bạn đã có tất cả mẫu đang bán."}</p>
        </div>
      )}
    </>
  );
}

function Offer({ item: i, gifts }: { item: StoreItem; gifts: number }) {
  if (i.order) {
    return (
      <>
        <p>
          <span className="tag">Chờ duyệt</span>
        </p>
        <div className="row">
          <a className="link" href={`/admin/store/${i.id}`}>
            Xem cách chuyển khoản
          </a>
          <StoreButton className="link" templateId={i.id} name={i.name} action="cancel" label="Hủy yêu cầu" next="/admin/store" confirm={`Hủy yêu cầu mua ${i.name}? Chỉ hủy khi bạn chưa chuyển khoản.`} />
        </div>
      </>
    );
  }
  if (i.required !== "retail") return <p className="muted small">Có trong gói {PLAN_NAMES[i.required]}. Liên hệ nền tảng để nâng gói.</p>;
  return (
    <>
      <p>
        <b style={{ fontWeight: 600 }}>{money(i.price ?? 0)}</b>
      </p>
      {i.rejected && <p className="err">Lần trước bị từ chối: {i.rejected}</p>}
      <div className="row">
        <StoreButton className="btn" templateId={i.id} name={i.name} action="buy" label="Mua" next={`/admin/store/${i.id}`} />
        {gifts > 0 && (
          <StoreButton className="btn ghost" templateId={i.id} name={i.name} action="gift" label="Dùng 1 lượt tặng" next="/admin/templates" confirm={`Dùng 1 lượt tặng để mở ${i.name}? Bạn còn ${gifts} lượt trong năm.`} />
        )}
      </div>
    </>
  );
}
