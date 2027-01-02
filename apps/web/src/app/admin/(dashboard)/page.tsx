import { describeDay, findTemplate, toDateTimeInputValue } from "@wedding/core";
import { getContainer } from "@web/composition";
import { boardTasks, daysText, filterBoard, nextStep, sortBoard, STAGES, stageOf, type BoardCard, type Stage } from "@web/lib/board";

export const dynamic = "force-dynamic";

const SEARCH_FROM = 8;
const WEEK = 7 * 24 * 60 * 60 * 1000;

export default async function InvitationListPage({ searchParams }: { searchParams: Promise<{ loc?: string; tim?: string }> }) {
  const query = await searchParams;
  const stage = Object.hasOwn(STAGES, String(query.loc)) ? (query.loc as Stage) : null;
  const name = String(query.tim ?? "");
  const c = getContainer();
  const now = c.clock.now();
  const today = toDateTimeInputValue(now).slice(0, 10);
  const [cards, leads] = await Promise.all([c.board.cards(c.agencyId), c.contactLeads.list(c.agencyId)]);
  const tasks = boardTasks(cards, leads.filter((l) => now.getTime() - l.createdAt.getTime() < WEEK).length, today);
  const shown = sortBoard(filterBoard(cards, today, stage, name), today);
  const href = (loc: Stage | null) => `/admin?${new URLSearchParams({ ...(loc && { loc }), ...(name && { tim: name }) })}`.replace(/\?$/, "");
  return (
    <div className="adm">
      <div className="top">
        <h1>Thiệp cưới</h1>
        <a className="btn" href="/admin/invitations/new">
          Tạo thiệp
        </a>
      </div>
      {tasks.length > 0 && (
        <section className="viec" aria-label="Việc cần xem">
          {tasks.map((t) => (
            <a key={t.text} href={t.href}>
              <b>{t.count}</b> {t.text}
            </a>
          ))}
        </section>
      )}
      {cards.length === 0 ? (
        <div className="empty">
          <h2>Chưa có thiệp nào</h2>
          <p>Bấm Tạo thiệp, nhập tên hai bạn và ngày cưới để bắt đầu.</p>
        </div>
      ) : (
        <>
          {cards.length > 1 && (
            <div className="loc">
              <nav aria-label="Lọc thiệp">
                {([null, ...Object.keys(STAGES)] as (Stage | null)[]).map((s) => (
                  <a key={s ?? "all"} href={href(s)} aria-current={s === stage ? "page" : undefined}>
                    {s ? STAGES[s] : "Tất cả"} <span>{filterBoard(cards, today, s, "").length}</span>
                  </a>
                ))}
              </nav>
              {(cards.length > SEARCH_FROM || name) && (
                <form role="search">
                  {stage && <input type="hidden" name="loc" value={stage} />}
                  <input type="search" name="tim" defaultValue={name} placeholder="Tìm tên cô dâu, chú rể" aria-label="Tìm theo tên" />
                </form>
              )}
            </div>
          )}
          {shown.length === 0 ? (
            <div className="empty">
              <h2>{name ? `Không có thiệp nào khớp “${name}”` : "Không có thiệp nào ở mục này"}</h2>
              <a className="link" href="/admin">
                Xem tất cả thiệp
              </a>
            </div>
          ) : (
            <ul className="ds">
              {shown.map((card) => (
                <Row key={card.id} card={card} today={today} />
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}

function Row({ card, today }: { card: BoardCard; today: string }) {
  const template = findTemplate(card.templateKey);
  const edit = `/admin/invitations/${card.id}`;
  const next = nextStep(card, today);
  const urgent = stageOf(card, today) === "draft" && boardTasks([card], 0, today).length > 0;
  return (
    <li>
      <span className="anh">{card.cover ? <img src={card.cover} alt="" loading="lazy" /> : "Chưa có ảnh"}</span>
      <div>
        <a className="ten" href={edit}>
          {card.coupleNames}
        </a>
        <p className="muted small">{template ? `Mẫu ${template.name}` : "Chưa có mẫu"}</p>
        <p className="row">
          <span className={card.published ? "tag live" : "tag"}>{card.published ? "Đã xuất bản" : "Nháp"}</span>
          {card.edited && <span className="tag">Có sửa chưa cập nhật</span>}
        </p>
      </div>
      <div>
        {card.weddingDate && (
          <>
            <b className={urgent ? "gap" : undefined}>{daysText(card.weddingDate, today)}</b>
            <p className="muted small">
              {describeDay(card.weddingDate).weekday}, {card.weddingDate.split("-").reverse().join("/")}
            </p>
          </>
        )}
      </div>
      <div>
        {card.replies > 0 ? (
          <>
            <b>{card.people} người sẽ đến</b>
            <p className="muted small">
              {card.guests > 0 ? `${card.replied}/${card.guests} khách mời riêng đã trả lời` : `${card.replies} lời trả lời`}
            </p>
          </>
        ) : (
          card.published && <p className="muted small">Chưa có ai trả lời</p>
        )}
        {card.wishesWaiting > 0 && <p className="muted small">{card.wishesWaiting} lời chúc chờ duyệt</p>}
      </div>
      <a className="btn ghost" href={edit + next.path} aria-label={`${next.label}: ${card.coupleNames}`}>
        {next.label}
      </a>
    </li>
  );
}
