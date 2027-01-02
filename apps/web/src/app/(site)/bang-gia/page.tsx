import { IncludedList } from "@web/components/site/included";
import { InviteCall } from "@web/components/site/invite-call";
import { sitePage } from "@web/lib/site-page";

export default async function PricingPage() {
  const page = await sitePage("pricing");
  return (
    <>
      <h1>{page.heroTitle}</h1>
      <p className="intro">{page.heroSubtitle}</p>
      {page.sections.length > 0 && (
        <div className="gia">
          {page.sections.map((s, i) => {
            // Dòng đầu là giá, các dòng sau là mô tả. Trang Website của studio có ghi rõ cách viết này
            const [price, ...rest] = s.body.split("\n");
            return (
              <section key={i}>
                <h2>{s.heading}</h2>
                <p className="tien">{price}</p>
                {rest.length > 0 && <p>{rest.join("\n")}</p>}
              </section>
            );
          })}
        </div>
      )}
      <IncludedList />
      <InviteCall title="Chưa biết chọn gói nào?" button="Nhờ studio tư vấn" />
    </>
  );
}
