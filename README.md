# Skill Lab · Vercel + Supabase

Bản xuất từ giao diện Skill Lab đã chốt ngày 29/12/2026. 180 buổi Marketing, 180 buổi AI, phiếu thực hành và hai chuyển cảnh đều nằm trong mã nguồn. Website dùng JavaScript, Vercel Node.js Functions và Supabase Auth + PostgreSQL. Không cần ChatGPT Sites hoặc Cloudflare D1 để chạy.

## Cập nhật bản tự nhận tên miền

Nếu đã tải bản trước lên GitHub, hãy chép đè các tệp trong ZIP này vào thư mục gốc của kho, giữ nguyên .git và .env.local riêng của bạn. Hai tệp sửa lỗi là `build.js` và `api/backend.js`. Không chạy lại SQL nếu đã cài đặt. Commit và đẩy lên nhánh đang liên kết Vercel. Dùng bản deploy của commit mới.

Vercel chỉ cần ba biến Supabase ở bảng dưới. Không cần APP_ORIGIN trên Vercel. Giữ bật Automatically expose System Environment Variables. Khi xử lý POST, máy chủ đối chiếu Origin với Host và tên miền do Vercel cung cấp. Production dùng VERCEL_PROJECT_PRODUCTION_URL, VERCEL_URL hoặc VERCEL_BRANCH_URL. Preview dùng địa chỉ deploy hoặc nhánh tương ứng. Bản này cho phép thêm skill.portfoliobyson.site và mkt-gold.vercel.app trên Production. Khi chuyển dự án, cập nhật hai tên miền này trong api/backend.js. Khi phát triển cục bộ dùng http://localhost:3000.

## Bắt đầu nhanh

1. Giải nén ZIP. Mở đúng thư mục chứa package.json và vercel.json. Dùng Node.js 24 và npm. Tạo **một dự án Supabase riêng** cho Skill Lab.
2. Vào Supabase → SQL Editor, dán toàn bộ nội dung `supabase/001_skilllab.sql` và chạy một lần với quyền postgres. Script tạo các bảng, quyền và hàm phục vụ ứng dụng. Giữ Data API bật cho schema public. Chưa chạy file 002.
3. Trong Authentication, bật Email/Password và xác nhận email. Sau khi deploy, đặt Site URL trong Supabase theo địa chỉ Production thực tế có https:// để liên kết trong email mở đúng website. Đặt mật khẩu tối thiểu 12 ký tự. Cấu hình nhà cung cấp SMTP cho email gửi tới học viên và kiểm thử trước khi mở đăng ký rộng rãi.
4. Cập nhật hai mẫu email bên dưới. Đây là bước cần thiết cho các liên kết xác nhận và đặt lại mật khẩu.
5. Đưa mã nguồn vào kho Git riêng và nhập kho trên Vercel. Chọn Framework Preset **Other** và Root Directory chứa package.json. Giữ cấu hình build và output theo vercel.json. Thêm các biến môi trường trước khi Deploy.
6. Tạo tài khoản quản trị theo phần tiếp theo, kiểm tra lại bằng một tài khoản học viên riêng.

## Tạo tài khoản quản trị đầu tiên

- Vào `/login?mode=register`, đăng ký bằng email do bạn kiểm soát, xác nhận email và đăng nhập. Nếu đã tắt đăng ký công khai, tạo tài khoản được xác nhận trong Authentication → Users của Supabase.
- Trong Authentication → Users, kiểm tra chính xác email và sao chép UUID của người cần cấp quyền.
- Mở `supabase/002_first_admin.sql`. Thay chuỗi UUID toàn số 0 bằng UUID vừa sao chép và chạy **riêng file này** trong SQL Editor. Không nhập mật khẩu trong SQL. Người dùng đầu tiên không tự động có quyền admin.
- Mở `/login?admin=1`, đăng nhập bằng email và mật khẩu vừa tạo. Đường dẫn quản trị là `/admin`. Tài khoản có quyền quản trị cũng thấy liên kết trong menu tài khoản.
- Muốn hạ quyền, dùng SQL Editor với UUID đã kiểm tra, giữ lại ít nhất một quản trị viên khác.

```sql
update public.sl_people set is_admin=false where id='THAY_UUID_QUAN_TRI_VIEN';
```

**Không có tài khoản hoặc mật khẩu mặc định.** Tránh dùng chung tài khoản. Khóa trong trang quản trị chặn truy cập các trang và API Skill Lab ở lần yêu cầu tiếp theo. Dữ liệu đã tải về thiết bị không bị xóa từ xa. Để vô hiệu hóa tài khoản trên toàn hệ thống, dùng thêm công cụ quản trị Supabase Auth.

## Biến môi trường

| Tên | Cách cấu hình |
| --- | --- |
| SUPABASE_URL | Project URL lấy từ Supabase |
| SUPABASE_PUBLISHABLE_KEY | Publishable key của cùng dự án |
| SUPABASE_SECRET_KEY | Secret key của cùng dự án. Chỉ khai báo phía máy chủ, chọn Sensitive trên Vercel |
| OPENAI_API_KEY | Tùy chọn. Chỉ cấu hình phía máy chủ khi muốn sử dụng AI thật |
| OPENAI_MODEL | Tùy chọn. Mặc định gpt-5.4-mini. Chọn model hỗ trợ Responses API |

Mỗi môi trường cần cấu hình email tương ứng. Không dùng khóa production cho bản xem thử. Không commit .env.local. Không đặt khóa trong thư mục public, mã trình duyệt, ảnh chụp hay nội dung bài học.

## Mẫu email Supabase

Trong Authentication → Email Templates, thay liên kết chính bằng mẫu tương ứng. Không dùng đường dẫn mặc định có access_token. Tắt tính năng viết lại đường dẫn theo dõi lượt nhấp của SMTP nếu làm mất phần sau dấu #.

**Confirm signup**

```html
<p>Chào mừng bạn đến với Skill Lab!</p>
<a href="{{ .SiteURL }}/login#type=signup&amp;code={{ .TokenHash }}">Xác nhận tài khoản</a>
```

**Reset password**

```html
<p>Bạn vừa yêu cầu đặt lại mật khẩu Skill Lab.</p>
<a href="{{ .SiteURL }}/login#type=recovery&amp;code={{ .TokenHash }}">Tạo mật khẩu mới</a>
<p>Nếu bạn không yêu cầu, hãy bỏ qua email này.</p>
```

Mở liên kết rồi bấm xác nhận hoặc đặt mật khẩu mới trên trang. Mã được xóa khỏi thanh địa chỉ sau khi trang tải. Nếu tải lại khi chưa hoàn tất, cần mở lại đường dẫn trong email. Kiểm tra giới hạn gửi email của Supabase và cấu hình SMTP khi không nhận được thư.

## Chạy và kiểm tra trên máy

Tạo .env.local từ .env.example, nhập giá trị của dự án thử nghiệm. Không chạy giao diện bằng cách nhấp đúp vào HTML.

```sh
npm ci
npm test
npm run build
npm run dev
```

Mở http://localhost:3000/login trên cùng máy. Để thử email cục bộ, dùng dự án thử có Site URL tương ứng. Bộ kiểm thử dùng PostgreSQL nhúng PGlite và dữ liệu giả, không yêu cầu khóa thật. Có thể chạy npm audit --omit=dev để kiểm tra thư viện chạy trên máy chủ.

## Vận hành

- Tài khoản xuất hiện trong trang quản trị khi người dùng đã xác nhận email và truy cập website. Tìm theo email, chọn **Quản lý**, cấp gói, nhập quyền lợi, số ngày, hạn mức tháng và số tiền đã thu. Gói mới thay thế gói trước, không cộng dồn. Có thể thu hồi, khóa và mở khóa học viên. Nhật ký ghi người thao tác, tài khoản đích và thời điểm.
- Số tiền dùng để ghi nhận giao dịch ngoài hệ thống. Chưa có thanh toán trực tuyến hoặc webhook đối soát. Mọi tài khoản hợp lệ đều có quyền học hai khóa. Gói hết hạn trở về Cơ bản và không cấp lượt AI. Giá trị mặc định là 0 lượt.
- AI chỉ nhận câu lệnh khi người học bấm Chạy thử tại Hạn mức AI. Để kiểm thử, đặt OPENAI_API_KEY trên máy chủ, triển khai lại, cấp gói có lượt rồi thử một yêu cầu ngắn. Giới hạn 1.200 ký tự đầu vào và 500 token đầu ra. Đếm lượt theo tháng tại Việt Nam. Nếu không nhận được câu trả lời, máy chủ yêu cầu hoàn lượt nội bộ. Kiểm soát chi phí tại nhà cung cấp API riêng. Chưa tích hợp chấm tự luận bằng AI.
- Bài làm tự lưu theo tài khoản trên trình duyệt. **Sao lưu máy chủ là thao tác thủ công** tại Tài khoản → Thông tin tài khoản → Tiến trình. Lưu riêng từng khóa, tối đa 3 MB JSON mỗi khóa. Tải về sẽ thay thế bản hiện có sau khi xác nhận. Quản trị viên thấy số buổi của bản lưu gần nhất. Đây là tiến độ tự học, không dùng làm chứng nhận độc lập.
- Khi chuyển từ bản cũ, xuất hai tệp JSON trên website cũ bằng đúng trình duyệt đã học. Vào /marketing.html#account và /ai#backup trên trang mới, nhập đúng tệp, kiểm tra rồi lưu lên máy chủ. Không có tài khoản, lịch sử thanh toán, bài làm cá nhân hay dữ liệu D1 thật trong ZIP.
- Không dùng máy chung để lưu nội dung riêng tư. Đăng xuất không xóa bản nháp trình duyệt. Sao lưu trước khi xóa dữ liệu trình duyệt.

## Ranh giới bảo mật và kiểm tra trước vận hành

- Chỉ public chứa tài nguyên tĩnh. API nạp nội dung pages sau khi xác minh người dùng bằng Supabase Auth. Kiểm tra quyền quản trị từ bảng sl_people mỗi yêu cầu. Không dùng metadata do học viên tự đặt để phân quyền.
- Cookie HttpOnly, SameSite=Lax, Secure trên HTTPS. POST kiểm tra Origin, loại nội dung và tài khoản cho thao tác đã đăng nhập. Giới hạn theo IP và email cho các thao tác xác thực. Giữ cấu hình giới hạn mặc định của Supabase Auth và cấu hình thêm giới hạn tại Vercel Firewall khi đưa lên Internet.
- RLS bật trên cả sáu bảng. Vai trò anon và authenticated không có quyền truy cập trực tiếp. Secret key có quyền vượt RLS, chỉ dùng ở Vercel. Mọi thay đổi quyền, gói và truy xuất bài làm phải kiểm tra người dùng trong mã máy chủ.
- Trang quản trị sử dụng mã ngoài, không cho chạy script nội tuyến. Giao diện giáo trình cũ vẫn cho phép thuộc tính sự kiện nội tuyến. Không nhúng HTML tùy ý từ nguồn bên ngoài. Chưa có MFA bắt buộc. Trước khi dùng cho hoạt động thu phí, nên bổ sung MFA cho admin, kiểm tra khôi phục dữ liệu, rà soát nhật ký và thử nghiệm với nhiều vai trò.
- Sau deploy, kiểm tra /admin khi chưa đăng nhập, khi dùng học viên và khi dùng quản trị viên. Thử đăng ký, xác nhận, quên mật khẩu, lưu và khôi phục bài làm, cấp gói 1 lượt, từ chối lượt thứ hai, thu hồi gói và đăng xuất. Không thử API tính phí nếu chưa có ngân sách được duyệt.

## Cấu trúc

- pages/ chứa trang học và 360 bài, cùng HTML quản trị được máy chủ kiểm tra quyền.
- public/ chứa giao diện, hình minh họa, hiệu ứng, font và giấy phép.
- api/backend.js xử lý phiên, tài khoản, tiến độ, quản trị và AI.
- lib/validate.js kiểm tra dữ liệu. supabase/ chứa SQL. tests/ chứa các kiểm thử.
- vercel.json và build.js cấu hình định tuyến, kiểm tra mã nguồn khi build.

Tài liệu tham khảo [Supabase Email Templates](https://supabase.com/docs/guides/auth/auth-email-templates), [Supabase Data API](https://supabase.com/docs/guides/api/securing-your-api), [Vercel Functions](https://vercel.com/docs/functions/runtimes/node-js).
