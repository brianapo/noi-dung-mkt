# Giao việc nội dung (Macsara Hair)

Trang nội bộ phòng Marketing: bộ phận Ads / Booking KOL / Amazon đặt order nội dung, team Sản xuất nhận làm, nộp thành phẩm, sau đó gắn số liệu hiệu quả. Giao tiếp với người dùng bằng tiếng Việt, ngắn gọn.

Tách khỏi dự án Order Hub (`C:\Users\manhd\Desktop\Shopify`) ngày 19/12/2026: **code và tên miền riêng, dữ liệu vẫn chung Supabase**. Dùng chung là chủ ý, không đề xuất tách database.

## Thư mục
- `web/`: trang thật, một file HTML/JS thuần, không cần build. Tải `index.html` + `icon-192.png` lên gốc tên miền.
- `demo/`: bản dữ liệu giả, không nối Supabase. Sửa `web/` xong chạy `node demo/tao-demo.js` để dựng lại.
- `supabase/`: SQL đã áp (migration `noidung_cau_noi_mkt`, 18/12/2026). Không tải lên host.
- `tai-lieu/app-nextjs-cu.zip`: app Next.js cũ, nguồn gốc của giao diện và công thức. DB thật đã siết hơn bản này.

## Giao diện (dựng lại 19/12/2026, theo mẫu Pyrova)
- Thanh bên + các trang: Tổng quan, Order (bảng theo bước / danh sách), Việc của tôi, Lịch, Hiệu quả, Hoạt động; tìm nhanh Ctrl K; sáng/tối lưu ở `localStorage.nd_theme`.
- Không thêm bảng hay cột nào. Khối lượng việc lưu ở `orders.spec.effort` (S/M/L = 1/2/3 điểm), tải mỗi người so với `SUC_CHUA` trong code.
- Luật chỉ có ở web, DB chưa chặn: gửi order phải có deadline; "Yêu cầu sửa" phải có ghi chú.
- Đo lường: trang chi tiết có mục Đo lường cho bài đã đăng, nhập tay vào `performance_snapshots` (source `manual`, số cộng dồn, lấy lần mới nhất); source `shopify` là số từng ngày, cộng lại. Trang Hiệu quả gộp cả hai, tách theo tiền tệ.
- Bước lead media duyệt (`internal_review`): web để sau cờ `DUYET_MEDIA` (demo bật, trang thật tắt). Bản nháp SQL ở `supabase/nhap-lead-media-duyet.sql`, **chưa áp, chờ người dùng duyệt**. Lead media = role lead + department production; chưa có tài khoản nào như vậy.
- Mục Nhân sự (19/12/2026): sau cờ `NHAN_SU` (demo bật, trang thật tắt). Người dùng đã chốt: chỉ Ads, Sale, Amazon đặt order, bỏ Booking; leader content/media duyệt order và phân người; người làm đề ra số phút, leader duyệt; quỹ 8 giờ/ngày, có thứ Bảy; sửa bài tính 30% số phút; trễ còn 80% điểm; Media +1 điểm mỗi thành phẩm. Điểm gốc = giờ chuẩn theo loại bài (1 điểm = 30 phút), không theo số phút người làm khai. Mục tiêu tháng: content 250, media 310 (60% quỹ giờ), chạy thử; khớp thì nâng 290/360. Xếp loại: 110 Vượt, 100 Đạt, 80 Gần đạt.
  - Lưu ở `orders.spec`: `est_min`, `est_ok`, `ngay_lam`, `chat` (điểm chất lượng 1-5), `copy_kind` (dạng bài chữ). Việc khác lưu ở `work_logs`. Nhóm content/media lấy từ `profiles.skills`.
  - Phân quyền xem (cùng cờ, hàm xemDuoc): quản lý xem hết; leader xem Tổng quan trong nhóm mình; nhân viên không có Tổng quan, chỉ thấy bộ phận hoặc nhóm mình. Mới lọc ở web, RLS hiện còn cho producer xem mọi order không phải nháp.
  - Để bật ở trang thật còn thiếu ở DB: RLS xem theo nhóm, bộ phận `sale` trong enum, leader (role lead + production) duyệt order và chấm order đã xong, chặn người làm tự duyệt phút hoặc tự chấm điểm. Chưa soạn SQL.

## Dữ liệu: Supabase project `ejgkmjvzvjrastdxalug` (Order MKT)
- Schema `public` là của trang này: orders, deliverables, performance_snapshots, comments, attachments, activity_log, profiles, kols, bookings, products, work_logs.
- Schema `shopify` là của Order Hub, **đang chạy thật** (đơn bán, nhà máy, kho, ads). Chỉ đọc, không sửa từ dự án này. `public.orders` là order nội dung, `shopify.orders` là đơn bán.
- Quyền do RLS và trigger `private.enforce_order_rules` chặn. Bảng CHUYEN trong web chỉ để ẩn/hiện nút; đổi luồng thì phải đổi cả `private.order_transition_actors`.
- Order mới bắt buộc ở nháp hoặc chờ duyệt và chưa có người làm, nên "Tạo và giao việc" là hai lệnh liên tiếp.
- RLS chặn thì Supabase trả 0 dòng chứ không báo lỗi: mọi lệnh ghi phải đi qua hàm `ghi()`.

## Tài khoản
Admin cấp ở Order Hub > Nhân viên > vai trò MKT + bộ phận. Trigger `shopify.sync_mkt_profile` tạo `public.profiles`: production thành producer, management thành manager, ads/booking/amazon thành member, admin Order Hub thành admin. Màn cấp quyền nằm trong code Order Hub.

## Cách làm việc
- Thay đổi trên Supabase: đưa bản nháp cho người dùng duyệt trước rồi mới áp.
- Thử nút bấm ở bản demo. `localhost:5501` nối dữ liệu thật, không bấm thử lệnh ghi ở đó.

## Lộ trình
1. Giao việc: xong.
2. Doanh thu theo bài: dùng dữ liệu bán của Order Hub (`shopify.order_sales` / `shopify.v_sales_that`), khớp qua `discount_code` / `utm_campaign` của deliverables. Người dùng đã đồng ý bỏ edge function `sync-shopify` cũ, nhưng nó và cron `sync-shopify-daily` chưa được gỡ. Người vai trò mkt không đọc được bảng bán hàng, nên cần hàm riêng chỉ trả số theo bài. Không trộn USD với VND.
3. Meta ads theo `meta_ad_ids` và hiệu suất từng người: chưa làm.
