# Thiệp Giáng sinh 🎄

Một trang web thiệp Giáng sinh nhỏ: mở hộp quà, tuyết rơi, xe tuần lộc bay lượn trên trời, lá thư tự gõ chữ, dây ảnh kẹp, cây thông treo điều ước, túi quà của ông già Noel, người tuyết và đồng hồ đếm ngược tới Noel.
Chạm vào đâu cũng bung ra tuyết, sao, tim, hộp quà, kẹo gậy, chuông và mũ Noel.

Trang chỉ gồm HTML/CSS/JS thuần, không cần cài đặt gì.

## Xem thử trên máy

Mở file `index.html` bằng Chrome, Edge hoặc Firefox (bấm đúp là được).

## Sửa chữ, tên, lời thư, phiếu quà

Tất cả nằm trong **`js/config.js`**. Mở bằng Notepad (hoặc VS Code) và sửa phần chữ trong dấu ngoặc kép:

| Mục | Ý nghĩa |
| --- | --- |
| `recipientName` | Tên người nhận (đang là `"em"`). Mọi chỗ có `{ten}` sẽ thay bằng tên này |
| `senderName` | Dòng ký tên ở cuối trang |
| `heroSubtitle` | Câu nhỏ dưới chữ "Merry Christmas" |
| `letterGreeting`, `letterParagraphs`, `letterSignature` | Lá thư: lời chào, các đoạn thư, lời ký |
| `wishes`, `wishFinale` | 12 điều ước treo trên cây thông, và câu hiện ra khi mở hết |
| `santaGifts` | Các phiếu quà trong túi ông già Noel (thêm bớt thoải mái) |
| `santaLines`, `santaFinale` | Câu ông già Noel nói, và câu khi rút hết quà |
| `snowmanLines`, `mistletoeMessage` | Câu người tuyết nói, câu khi chạm cây tầm gửi |

Lưu ý: giữ nguyên dấu ngoặc kép `"..."` và dấu phẩy cuối mỗi dòng.

## Thêm / đổi ảnh và nhạc

1. Chép ảnh (`.jpg`, `.png`, `.webp`) vào thư mục `Ảnh và video/Ảnh`.
   Nhạc (`.mp3`) vào `Ảnh và video/Video`.
2. Bấm đúp **`cap-nhat-anh-nhac.bat`**. Công cụ sẽ tạo ảnh thu nhỏ (cho trang tải nhanh) và cập nhật danh sách ảnh, nhạc.
3. Mở lại `index.html` để xem.

- Ảnh chụp từ iPhone dạng `.HEIC` trình duyệt không mở được: hãy đổi sang JPG trước.
- Bài nhạc có đoạn im lặng ở đầu/cuối: sửa mục `music.cut` trong `js/config.js` (tính bằng giây).
  Bài hiện tại đang phát từ giây 6, tới giây 227 thì quay lại. Đổi sang bài khác thì thêm một dòng cho bài đó, không thì bài được phát nguyên vẹn.
- Muốn ghi chú thích cho ảnh, sửa mục `photos` trong `js/config.js`, ví dụ:
  `photos: [ { file: "ten-anh.jpg", caption: "Lần đầu đi chơi Noel" } ]`

## Đăng lên mạng để gửi link

**GitHub Pages**: trang được đưa lên một kho (repository) GitHub và có link dạng `https://<tên-tài-khoản>.github.io/<tên-kho>/`.
Sau khi sửa gì đó, chạy 3 lệnh này trong thư mục dự án để cập nhật (1–2 phút sau link sẽ đổi theo):

```
git add -A
git commit -m "Cap nhat thiep"
git push
```

**Netlify Drop** (không cần git): vào https://app.netlify.com/drop rồi kéo cả thư mục dự án thả vào.

⚠️ **Riêng tư:** trang đăng lên mạng thì ai có link cũng xem được. Với GitHub Pages miễn phí, kho phải để công khai, nên người khác vào trang GitHub của bạn cũng xem và tải được ảnh, nhạc trong đó. File nhạc là bài hát có bản quyền, có thể bị GitHub yêu cầu gỡ.

## Vài điều nên biết

- Lần đầu mở trang, nhạc chỉ phát sau khi bấm "Mở quà" (trình duyệt chặn tự phát nhạc). Nút đĩa nhạc ở góc phải để tắt/bật. Nếu file mp3 lỗi, trang tự chơi giai điệu "Silent Night" thay thế.
- Nút ❄ ở góc phải đổi lượng tuyết: nhẹ, vừa, bão tuyết.
- Máy nào bật chế độ **giảm chuyển động** (Windows: Cài đặt → Trợ năng → Hiệu ứng hình ảnh → tắt "Hiệu ứng hoạt ảnh"; iPhone: Giảm chuyển động) thì trang tự chạy bản nhẹ nhàng: ít tuyết hơn, xe tuần lộc bay chậm và lượn ít, đèn không nhấp nháy.

## Cấu trúc thư mục

```
index.html               khung trang
css/                     giao diện
js/config.js             ← nơi sửa chữ
js/media-list.js         danh sách ảnh, nhạc (do công cụ tự tạo, không cần sửa)
js/*.js                  hiệu ứng: tuyết, bầu trời, xe tuần lộc, thư, ảnh, cây thông, ông già Noel...
assets/thumbs/           ảnh thu nhỏ (do công cụ tự tạo)
Ảnh và video/            ảnh và nhạc gốc của bạn
cap-nhat-anh-nhac.bat    công cụ cập nhật ảnh, nhạc
```
