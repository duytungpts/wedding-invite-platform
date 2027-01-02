import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { composeCard, MUSIC } from "@wedding/core";
import { Questions } from "@web/components/site/questions";
import { Sections } from "@web/components/site/sections";
import { TemplateGrid } from "@web/components/site/template-grid";
import { TryPhotos } from "@web/components/site/try-photos";
import { getContainer } from "@web/composition";
import { sampleCard, setsFor, startSet } from "@web/lib/sample-card";
import { sitePage } from "@web/lib/site-page";
import { STORY } from "@web/lib/template-story";
import { siteTemplates } from "@web/lib/templates";

type Props = { params: Promise<{ id: string }> };

const find = async (id: string) => {
  const templates = await siteTemplates(getContainer());
  return { templates, template: templates.find((t) => t.id === id) };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const { template } = await find(id);
  return template ? { title: `Mẫu thiệp cưới ${template.name}`, description: STORY[id] ?? template.tagline } : {};
}

/** Giới thiệu một mẫu. Chỉ mở được mẫu đang hiện trên website (BR06). */
export default async function TemplatePage({ params }: Props) {
  const { id } = await params;
  const [{ templates, template }, home] = await Promise.all([find(id), sitePage("home")]);
  if (!template) notFound();
  const now = getContainer().clock.now();
  const sets = setsFor(id).map(({ id: key, name }) => {
    const { content, assets } = sampleCard(key);
    const { dark, light } = composeCard(content, assets, template, { now, studio: null }).colors;
    return { id: key, name, dark, light };
  });
  const others = templates.filter((t) => t.id !== id).slice(0, 3);
  const card = `/mau-thiep/${id}/thiep`;
  return (
    <>
      <nav className="duong" aria-label="Đường dẫn trang">
        <ol>
          <li>
            <Link href="/">Trang chủ</Link>
          </li>
          <li>
            <Link href="/mau-thiep">Mẫu thiệp</Link>
          </li>
          <li aria-current="page">{template.name}</li>
        </ol>
      </nav>
      <TryPhotos card={card} sets={sets} start={startSet(id)} still={`/templates/${id}-dai.webp`} album={template.album.max} music={MUSIC[template.music]} ownColor={!!(template.colors || template.design)}>
        <h1>{template.name}</h1>
        <p className="tag">{template.tagline}</p>
        {STORY[id] && <p className="intro">{STORY[id]}</p>}
        <div className="nut">
          <Link className="btn" href={`/lien-he?mau=${id}`}>
            Chọn mẫu này
          </Link>
          <a className="btn ghost can-rong" href={card}>
            Xem kín màn hình
          </a>
        </div>
      </TryPhotos>
      <section className="soan">
        <h2>Hai bạn gửi studio những gì</h2>
        <dl>
          <div>
            <dt>Ảnh cưới</dt>
            <dd>Một ảnh chụp chung làm bìa, ảnh riêng từng người nếu có, và ảnh cho album. Mẫu này đặt được tối đa {template.album.max} ảnh.</dd>
          </div>
          <div>
            <dt>Tên hai bên</dt>
            <dd>Tên cô dâu, chú rể và bố mẹ hai bên, viết đúng dấu như muốn hiện trên thiệp.</dd>
          </div>
          <div>
            <dt>Ngày giờ và địa điểm</dt>
            <dd>Giờ làm lễ, tên nhà hàng hoặc nhà riêng, địa chỉ đầy đủ. Ngày âm thiệp tự tính.</dd>
          </div>
          <div>
            <dt>Danh sách khách mời</dt>
            <dd>Không bắt buộc, một link gửi chung là đủ. Muốn mời đích danh ai thì gửi studio tên và cách xưng hô, ví dụ bác Hùng, gia đình cô Lan.</dd>
          </div>
          <div>
            <dt>Tài khoản mừng cưới</dt>
            <dd>Không bắt buộc. Tối đa hai tài khoản, thiệp tự tạo mã QR.</dd>
          </div>
        </dl>
      </section>
      <Sections sections={home.sections} />
      <Questions />
      {others.length > 0 && (
        <section>
          <h2>Xem thêm mẫu khác</h2>
          <TemplateGrid templates={others} />
        </section>
      )}
    </>
  );
}
