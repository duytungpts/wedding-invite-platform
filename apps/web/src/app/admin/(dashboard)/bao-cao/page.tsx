import { pickMonth, recentMonths } from "@wedding/core";
import { MonthPicker } from "@web/components/admin/month-picker";
import { getContainer } from "@web/composition";

export const dynamic = "force-dynamic";

const n = (value: number) => value.toLocaleString("vi-VN");

export default async function ReportPage({ searchParams }: { searchParams: Promise<{ thang?: string }> }) {
  const c = getContainer();
  const now = c.clock.now();
  const month = pickMonth((await searchParams).thang, now);
  const { cards, leads } = await c.reports.month(c.agencyId, month);
  const asked = leads.website + leads.card;
  const sum = (key: "views" | "replies") => cards.reduce((total, card) => total + card[key], 0);
  return (
    <div className="adm">
      <div className="top">
        <h1>
          Báo cáo tháng {Number(month.slice(5))}, {month.slice(0, 4)}
        </h1>
        <MonthPicker months={recentMonths(now)} value={month} />
      </div>
      {cards.length + asked === 0 ? (
        <div className="empty">
          <h2>Chưa có dữ liệu trong tháng này</h2>
          <p>Số liệu bắt đầu có từ tháng bạn xuất bản thiệp đầu tiên.</p>
        </div>
      ) : (
        <>
          <div className="stats">
            {(
              [
                [cards.filter((card) => card.published).length, "thiệp xuất bản trong tháng"],
                [sum("views"), "lượt xem thiệp"],
                [sum("replies"), "khách đã trả lời"],
                [asked, "khách hỏi làm thiệp"],
              ] as const
            ).map(([value, label]) => (
              <p key={label}>
                <b>{n(value)}</b>
                {label}
              </p>
            ))}
          </div>
          <section className="sec">
            <h2>Từng thiệp</h2>
            {cards.length === 0 ? (
              <p className="muted">Tháng này chưa có thiệp nào được xem hoặc xuất bản.</p>
            ) : (
              <table data-testid="report-cards">
                <thead>
                  <tr>
                    <th>Cặp đôi</th>
                    <th className="so">Lượt xem</th>
                    <th>Trả lời</th>
                  </tr>
                </thead>
                <tbody>
                  {cards.map((card) => (
                    <tr key={card.invitationId}>
                      <td>
                        <a className="link" href={`/admin/invitations/${card.invitationId}`}>
                          {card.coupleNames}
                        </a>
                        {card.published && (
                          <>
                            <br />
                            <span className="muted small">Xuất bản trong tháng này</span>
                          </>
                        )}
                      </td>
                      <td className="so">{n(card.views)}</td>
                      <td>{n(card.replies)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <p className="hint">Lượt xem là số lần mở, không phải số người.</p>
          </section>
          <section className="sec">
            <h2>Khách hỏi đến từ đâu</h2>
            <table data-testid="report-leads">
              <tbody>
                <tr>
                  <td>Website</td>
                  <td>{n(leads.website)}</td>
                </tr>
                <tr>
                  <td>Cuối thiệp cưới</td>
                  <td>{n(leads.card)}</td>
                </tr>
              </tbody>
            </table>
          </section>
        </>
      )}
    </div>
  );
}
