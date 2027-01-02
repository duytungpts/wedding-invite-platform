import { LongCard } from "./template-grid";

/** Những gì thiệp nào cũng có, không phụ thuộc mẫu hay gói. */
const PARTS = [
  ["Một link gửi cho mọi người", "Gửi vào nhóm Zalo, Messenger hay đăng Facebook đều được. Muốn mời đích danh ai thì có link riêng ghi tên người đó."],
  ["Ngày giờ và đường đi", "Lịch cưới có cả ngày âm, giờ làm lễ, địa chỉ và nút mở bản đồ."],
  ["Khách trả lời ngay trên thiệp", "Khách bấm có đến hay không, đi mấy người. Hai bạn biết trước cần bao nhiêu chỗ."],
  ["Lời chúc và mừng cưới", "Khách ở xa viết lời chúc và xem được tài khoản để gửi mừng. Lời chúc được duyệt rồi mới hiện."],
  ["Ảnh cưới và nhạc nền", "Ảnh của hai bạn chuyển động theo tay cuộn. Nhạc chỉ phát khi khách bấm."],
] as const;

export function Included({ templateId }: { templateId: string }) {
  return (
    <section className="co">
      <LongCard id={templateId} />
      <div>
        <h2>Khách mở link là thấy đủ</h2>
        <dl>
          {PARTS.map(([name, text]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export function IncludedList() {
  return (
    <section className="gom">
      <h2>Thiệp nào cũng có</h2>
      <ul>
        {PARTS.map(([name]) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
    </section>
  );
}
