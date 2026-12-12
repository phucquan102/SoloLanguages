# Kho từ vựng tiếng Hàn

`krdict.json` chứa đầu mục, nghĩa tiếng Việt và ký hiệu phát âm được chọn từ bản JSON ngày 19-11-2026 của **Từ điển tiếng Hàn cơ bản, Viện Quốc ngữ Quốc gia Hàn Quốc**. Phần dữ liệu đã tuyển chọn này dùng [CC BY-SA 2.0 KR](https://creativecommons.org/licenses/by-sa/2.0/kr/). [Bản tải gốc](https://krdict.korean.go.kr/download/downloadPopup) · [Điều khoản sử dụng](https://krdict.korean.go.kr/eng/kboardPolicy/copyRightTermsInfo)

Nhãn sơ, trung và cao cấp đến từ từ điển. Kho giữ một mục chính cho mỗi cách viết Hangul, bỏ phụ tố và mục thiếu nghĩa Việt. Nhóm cao cấp được đối chiếu với danh sách từ vựng cho người học của Viện Quốc ngữ Quốc gia Hàn Quốc, công bố theo KOGL loại 1. Thứ tự ưu tiên dùng thứ hạng tần suất của danh sách khi có. Kho giữ riêng cấp độ từ điển và cấp bài học TOPIK. [Danh sách đối chiếu](https://www.korean.go.kr/front_eng/down/down_02V.do?etc_seq=71)

Từ đã có trong bài được ưu tiên khi hai đầu mục trùng mặt chữ. ID của mục bổ sung lấy từ mã từ điển để người học giữ được tiến độ ôn tập. Kho mang theo tham chiếu đến từng mục từ điển gốc. Các file âm thanh trong app được tạo riêng.

Để cập nhật kho, tải bản **JSON đầy đủ** và file **XLS danh sách từ vựng** từ hai trang trên. Cài `xlrd==2.0.2` trong môi trường Python riêng rồi chạy từ gốc repo.

```sh
python languages/ko/scripts/import-krdict.py korean-dictionary.zip korean-wordlist.xls languages/ko/src/content/bank/krdict.json
```

Khi đổi bản từ điển, cập nhật ngày và phiên bản nguồn trong `index.ts` rồi kiểm tra số lượng, mã mục và các cấp trước khi triển khai.
