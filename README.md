# Miền văn · Số 01

**Diện mạo văn xuôi đương đại Việt Nam**

[Đọc tạp chí trên GitHub Pages](https://namtran511.github.io/Lnweb3/) · [Tải bản PDF 73 trang](https://namtran511.github.io/Lnweb3/assets/mien-van-so-01.pdf)

Sáu bài viết trong số đầu tiên cùng tìm hiểu những thay đổi của văn xuôi Việt Nam sau năm 1975. Từ bãi bồi trong *Bến quê* đến bến đò nơi Mây gặp lại cha trong *Người trở về*, bạn có thể theo một hình ảnh qua nhiều tác phẩm hoặc chọn từng bài trong mục lục.

## Mục lục

| Bài viết | Thời gian đọc |
| --- | ---: |
| [Những dấu mốc của văn xuôi Việt Nam sau 1975](https://namtran511.github.io/Lnweb3/#bai/1) | 5 phút |
| [Từ vẻ đẹp lí tưởng đến sự thật đời thường](https://namtran511.github.io/Lnweb3/#bai/2) | 28 phút |
| [Cách tân nghệ thuật trong truyện ngắn Nguyễn Huy Thiệp sau 1975](https://namtran511.github.io/Lnweb3/#bai/3) | 29 phút |
| [Từ trang văn đến màn ảnh](https://namtran511.github.io/Lnweb3/#bai/4) | 11 phút |
| [Nguyễn Ngọc Tư – Người viết những phận đời nhỏ bé](https://namtran511.github.io/Lnweb3/#bai/5) | 9 phút |
| [Phạm Thị Hoài – Dấu ấn trong văn xuôi Việt Nam đương đại](https://namtran511.github.io/Lnweb3/#bai/6) | 7 phút |

## Cách đọc và tìm tư liệu

- Chọn **Mục lục** trên bìa để tìm bài. Mở **Đọc nhanh** ở đầu mỗi bài để xem tóm tắt và đi thẳng đến đoạn phân tích.
- Nhấn kính lúp để tìm theo tác phẩm hoặc tên nhà văn. Bạn có thể gõ `chiec thuyen ngoai xa` không dấu.
- Chọn **Cỡ chữ** để phóng to chữ hoặc đổi màu giấy. Trên điện thoại, thanh công cụ luôn hiện khi cuộn. Vào **Thêm → Hướng dẫn đọc** để xem lại hướng dẫn.
- Chọn **Lưu bài** để đưa bài vào **Kệ sách**. Bôi đen một câu trên máy tính hoặc nhấn giữ đoạn văn trên điện thoại để lưu trích dẫn hay tải ảnh.
- Chọn **Bản đồ văn chương** để tìm bài theo địa danh. **Phòng tư liệu** có 16 hình ảnh kèm chú thích và liên kết nguồn. Bài viết về điện ảnh sử dụng ảnh tĩnh.
- Bìa đổi ánh sáng theo giờ trên thiết bị. Bạn có thể chọn cảnh khác hoặc tạm dừng hiệu ứng ở góc dưới bên phải. Âm thanh chỉ phát khi bạn bật.

Kệ sách, trích dẫn, vị trí đọc và tùy chọn hiển thị được lưu trong trình duyệt bằng `localStorage`. Dữ liệu này không đồng bộ giữa các thiết bị. Xóa dữ liệu trang web sẽ xóa các mục đã lưu.

## Chạy trên máy cá nhân

Đây là trang web tĩnh dùng HTML, CSS và JavaScript. Với Git và Python 3, chạy các lệnh sau trong terminal.

```sh
git clone https://github.com/namtran511/Lnweb3.git
cd Lnweb3
python3 -m http.server 3000 --bind 127.0.0.1
```

Mở [http://127.0.0.1:3000/](http://127.0.0.1:3000/). Nhấn **Ctrl+C** để dừng máy chủ. Không cần cài thư viện JavaScript hoặc chạy bước biên dịch.

## Biên tập và bảo trì

| Tệp | Nội dung |
| --- | --- |
| `index.html`, `style.css`, `app.js` | Trang chủ, điều hướng, hộp thoại và trạng thái đọc |
| `issue.js`, `notes.js` | Bản thảo, ban biên tập, chú thích ảnh và nguồn tư liệu |
| `cover.js`, `journeys.js` | Cảnh trên bìa, thư ngỏ và bản đồ |
| `reader.js`, `reading.js`, `edition.js` | Trình đọc, tóm tắt, ký họa, tìm kiếm và kệ sách |
| `archive.js`, `quotes.js`, `sound.js` | Phòng tư liệu, trích dẫn và âm thanh |
| `closing.js`, `assets/` | Trang cuối, hình ảnh, phông chữ, mã QR và PDF |

Các mô-đun giao diện có tệp CSS cùng tên. Khi thêm hoặc di chuyển đoạn văn trong `issue.js`, hãy kiểm tra lại các chỉ mục đoạn trong mục lục, tóm tắt, trích dẫn và ký họa. Giữ thứ tự bài để các liên kết đã chia sẻ và vị trí đọc đã lưu tiếp tục trỏ đúng bài.

GitHub Pages có thể phục vụ trực tiếp thư mục gốc của nhánh `main`. Sau khi cập nhật, thử mở liên kết trực tiếp đến một bài, lưu bài, tải lại trang và kiểm tra bản PDF trên cả điện thoại lẫn máy tính.

> **Lưu ý khi chia sẻ**
> Mã QR và đường dẫn ở cuối bản PDF hiện trỏ đến `https://namtran511.github.io/lnweb/`. Để mở đúng phiên bản trong kho này, dùng [đường dẫn Lnweb3](https://namtran511.github.io/Lnweb3/).

## Nguồn tư liệu

Ban biên tập Miền văn cung cấp bản thảo và ảnh tư liệu. Tranh bìa, tranh chuyên mục và bộ ký họa được tạo bằng AI. Sơ đồ văn chương sử dụng dữ liệu đường bờ biển từ [Natural Earth](https://www.naturalearthdata.com/). Giấy phép các phông chữ nằm trong [assets/fonts](assets/fonts/).
