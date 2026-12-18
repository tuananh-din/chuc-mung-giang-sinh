/**
 * ============================================================
 *  CẤU HÌNH — CHỈ CẦN SỬA FILE NÀY
 * ============================================================
 *  • Tên người nhận, lời chúc, lá thư, lời nhắn trong các quả châu.
 *  • Trong mọi đoạn chữ, viết {ten} để tự chèn tên người nhận.
 *  • ẢNH: chép ảnh vào thư mục  "Ảnh và video/Ảnh"
 *    rồi bấm đúp file  cap-nhat-anh-nhac.bat  (tự tạo ảnh thu nhỏ + danh sách ảnh).
 *  • NHẠC: chép file .mp3 vào  "Ảnh và video/Video"  rồi cũng bấm đúp  cap-nhat-anh-nhac.bat
 *    Nhiều bài → phát nối nhau. Không có bài nào → tự chơi hộp nhạc "Silent Night".
 */
window.XMAS_CONFIG = {
  // Tên người nhận (hiện ở hộp quà, tiêu đề, lá thư...). Ví dụ: "Linh"
  recipientName: "em",
  senderName: "— người muốn cùng em đón thật nhiều mùa Giáng sinh",

  heroSubtitle: "Ở đây làm gì có tuyết, nên anh làm tặng {ten} cả một bầu trời tuyết rơi. Chạm vào đâu cũng được nhé ❄",

  /* ---------- LÁ THƯ ---------- */
  letterGreeting: "Gửi {ten} của anh,",
  letterParagraphs: [
    "Giáng sinh lại về rồi. Phố xá giăng đèn lấp lánh, quán nào cũng mở nhạc Noel, còn anh thì chỉ mong được nắm tay {ten} đi giữa những con đường ấy.",
    "Cảm ơn em vì đã đến và ở lại, vì những ngày bình thường bỗng trở nên đáng nhớ chỉ vì có em bên cạnh. Năm nay anh không ước gì nhiều, chỉ mong em luôn khỏe mạnh, luôn cười thật tươi, và để anh được cùng em đón thêm thật nhiều mùa Giáng sinh nữa.",
    "Trời lạnh nhớ mặc thật ấm. Mệt thì cứ dựa vào anh. Món quà này nhỏ thôi, nhưng mỗi bông tuyết trong đây đều là một lần anh nghĩ về em đó."
  ],
  letterSignature: "Yêu em, Giáng sinh vui vẻ nhé 🎄",

  /* ---------- ẢNH ---------- */
  // Thư mục chứa ảnh (tính từ chỗ để file index.html)
  photosFolder: "Ảnh và video/Ảnh",
  // Không bắt buộc: thêm chú thích, hoặc xếp ảnh muốn hiện trước.
  // Ảnh không ghi ở đây vẫn hiện bình thường, chỉ là không có chú thích riêng.
  photos: [
    // { file: "166c67fe-acce-44c8-b3ed-ec0d14970066.jpg", caption: "Noel đầu tiên của mình" },
  ],

  /* ---------- CÂY THÔNG ĐIỀU ƯỚC (mỗi dòng là một quả châu) ---------- */
  wishes: [
    "Mong {ten} có một mùa Giáng sinh thật ấm áp và bình yên.",
    "Ông già Noel nhắn: năm nay {ten} ngoan lắm, nên được tặng hẳn một anh người yêu 🎁",
    "Chúc {ten} luôn khỏe mạnh, ăn ngon, ngủ ngon và cười thật nhiều.",
    "Mỗi bông tuyết rơi trên trang này là một lần anh nhớ em.",
    "Ở xa không nắm được tay em, nên anh gửi hơi ấm vào từng bông tuyết này.",
    "Mong mình sẽ cùng nhau đón thật nhiều mùa Giáng sinh nữa.",
    "Năm mới, mong mọi điều {ten} ước đều thành sự thật.",
    "Món quà đẹp nhất năm nay của anh là có {ten}.",
    "Mong những ngày mệt mỏi của {ten} sẽ tan nhanh như tuyết gặp nắng.",
    "Đêm Noel này, anh chỉ muốn ôm {ten} thật lâu.",
    "Cảm ơn {ten} vì đã làm mọi ngày của anh sáng hơn cả cây thông này.",
    "Dù xa đến mấy, mong em lúc nào cũng thấy ấm vì biết luôn có anh ở đây."
  ],
  wishFinale: "{ten} mở hết quả châu rồi đó! Ngôi sao trên đỉnh là dành cho em — vì em là điều sáng nhất trong năm nay của anh ⭐",

  /* ---------- TÚI QUÀ CỦA ÔNG GIÀ NOEL (mỗi dòng là một phiếu quà) ---------- */
  // Toàn quà tinh thần, ở xa vẫn tặng được
  santaGifts: [
    "Phiếu gọi video thật lâu, em chưa buồn ngủ thì anh chưa cúp máy 📞",
    "Phiếu được nhõng nhẽo cả ngày, anh chiều hết 😚",
    "Phiếu được anh nghe em kể chuyện cả buổi 👂",
    "Phiếu một lời chúc ngủ ngon mỗi tối, không thiếu tối nào 🌙",
    "Phiếu một bài hát anh tự hát tặng em, lệch tông cũng phải nghe 🎤",
    "Phiếu được anh khen \"em xinh nhất\" bất cứ lúc nào em đòi 🥰",
    "Phiếu một tin nhắn \"anh nhớ em\" bất ngờ giữa ngày 💬",
    "Phiếu anh nhận lỗi trước, kể cả khi không phải lỗi của anh 😅",
    "Phiếu một cái ôm từ xa, gửi qua màn hình nha 🤗",
    "Phiếu một nụ hôn gió, bay qua màn hình tới em 😘"
  ],
  santaLines: [
    "Ho ho ho! Quà của {ten} đây 🎁",
    "Năm nay {ten} ngoan lắm, ông biết hết đó!",
    "Thêm một món nữa nè, cầm chắc nha!",
    "Quà này có người ở xa nhờ ông mang tới đó 😉",
    "Ho ho ho! Giáng sinh vui vẻ!"
  ],
  santaFinale: "Hết quà trong túi rồi! Món quà lớn nhất là tình cảm anh ấy dành cho {ten}, to quá nên túi của ông chứa không nổi 🎅",

  /* ---------- NGƯỜI TUYẾT & CÂY TẦM GỬI ---------- */
  snowmanLines: [
    "Chào {ten}! Mình là người tuyết, được anh ấy nhờ đứng đây canh em đó ⛄",
    "Ôm mình thì hơi lạnh, để dành cái ôm cho anh ấy nha 😄",
    "Anh ấy dặn: nhớ mặc ấm, uống nước ấm, và nhớ anh ấy nữa.",
    "Chạm vào cây tầm gửi ở trên kia thử xem 😉",
    "Giáng sinh vui vẻ nha {ten}! Cười lên nào ☃"
  ],
  mistletoeMessage: "Đứng dưới cây tầm gửi là phải hôn nhau đó! Anh ở xa nên ghi nợ trước nha 💋",

  /* ---------- NHẠC ---------- */
  // Thư mục chứa nhạc. Để trống music.src thì trang tự lấy các bài trong thư mục này.
  musicFolder: "Ảnh và video/Video",
  music: {
    src: "",        // hoặc ghi tên file, vd: "bai-hat.mp3" — nhiều bài: ["a.mp3", "b.mp3"]
    volume: 0.8,    // âm lượng 0 → 1
    // Bỏ đoạn im lặng ở đầu và cuối bài (tính bằng giây): phát từ giây "start",
    // tới giây "end" thì quay lại "start". Bài nào không ghi ở đây thì phát nguyên bài.
    cut: {
      "MIN-x-VINCOM-HOA-NHIP-GIANG-SINH-OFFICIAL-MUSIC-VIDEO.mp3": { start: 6, end: 227 }
    }
  }
};
