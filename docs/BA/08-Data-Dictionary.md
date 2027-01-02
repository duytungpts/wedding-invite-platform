# Từ điển dữ liệu nghiệp vụ

Tên dữ liệu mới là tên dự kiến, có thể đổi khi xây dựng.

## Site đại lý

| Dữ liệu | Ý nghĩa và giới hạn |
|---|---|
| agencyId | Định danh đại lý sở hữu dữ liệu |
| hiddenTemplates | Mẫu đại lý tự ẩn khỏi website, bắt đầu trống. Thay cho enabledTemplates |
| entitlementSnapshot | Bản quyền dùng gần nhất, dùng khi mất kết nối với site chính |
| brideName, groomName, weddingDate | Tên hai người và ngày cưới theo lịch |
| brideParents, groomParents | Tên cha mẹ hai bên, có thể để trống |
| slug, templateId | Đường dẫn có phần ngẫu nhiên và mã mẫu |
| status, publishedAt | Nháp hoặc đã xuất bản, và thời điểm xuất bản |
| reviewToken, reviewExpiresAt | Mã và hạn của link xem thử đang dùng, trống nếu chưa tạo |
| showStudio | Hiện tên studio ở chân thiệp, bật sẵn |
| firstPublishedAt | Lần đầu thiệp được xuất bản, dùng cho báo cáo tháng. Cập nhật lại không đổi |
| showcase, showcaseConsentAt | Giới thiệu trên trang Cặp đôi và thời điểm cặp đôi đồng ý |
| config.sections | Các phần nội dung theo mẫu, gồm lịch, bản đồ, đếm ngược, nhạc, QR |
| events | Từng lễ có tên, thời điểm, địa điểm. Mốc muộn nhất dùng cho BR15 |
| guestId, firstOpenedAt | Khách của một thiệp và thời điểm mở lần đầu, trống nếu chưa mở |
| source | Phản hồi từ khách có link riêng hoặc từ link chung |
| attending, partySize | Đi hay vắng và số người, từ 0 đến 10 |
| approved | Lời chúc mới chưa được duyệt |
| rsvpYes, rsvpNo, wishes | Số phản hồi đi, vắng và lời chúc đã duyệt |
| lead.name, lead.phone | Người cần tư vấn. Điện thoại lưu dạng chữ để giữ số 0 đầu |
| lead.templateId | Mẫu cặp đôi chọn khi gửi yêu cầu, trống nếu chưa chọn |
| lead.sourceInvitationId | Thiệp mang khách đến, trống khi khách đến từ website |
| lead.consentText, lead.consentAt | Nội dung và thời điểm khách đồng ý |

Một người trả lời đi cùng nhóm ba người tạo một xác nhận đi. Không dùng rsvpYes làm số ghế, dùng tổng partySize của các phản hồi đi.

## Site chính

| Dữ liệu | Ý nghĩa và giới hạn |
|---|---|
| plan | basic, pro hoặc ultra. Tên cũ base và standard chuyển thành basic |
| nextPlan | Gói thấp hơn sẽ áp dụng từ kỳ gia hạn, nếu có |
| expiresAt | Ngày hết hạn. Cũng xác định năm sử dụng của lượt tặng |
| storageLimit | Dung lượng ảnh theo gói. Số thử: 5, 15, 40 GB |
| template.access | Đúng một giá trị: basic, pro, ultra hoặc retail |
| template.price | Chỉ có khi access là retail |
| template.status | Nháp, đang bán, ngừng bán |
| collection | Nhóm trưng bày như New Release, không ảnh hưởng quyền dùng |
| purchaseRequest | Đại lý, mẫu, giá lúc gửi, mã chuyển khoản (MAU + 1000 + số đơn), trạng thái: chờ duyệt, đã duyệt, từ chối, đã hủy |
| entitlement | Quyền dùng mẫu bán lẻ, nguồn mua hoặc tặng, thời điểm cấp và thu hồi |
| giftUsed | Số lượt tặng đã dùng trong năm sử dụng, đếm từ entitlement. Thu hồi thì trả lại lượt. Số thử mỗi năm: 0, 2, 6 |
| syncStatus | Đã ghi nhận, đã đồng bộ, hoặc lỗi kèm lý do |
| targetTag, runningTag | Phiên bản dự kiến và phiên bản thực tế của từng site |
