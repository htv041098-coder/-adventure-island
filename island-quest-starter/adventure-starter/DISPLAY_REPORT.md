# Báo cáo nâng cấp hiển thị

## Trước và sau

| Kịch bản Edge | Trước, bộ đệm Canvas | Sau, bộ đệm cửa sổ | Sau, toàn màn hình |
| --- | ---: | ---: | ---: |
| Full HD 1920 × 1080, DPR 1 | 640 × 360 | 1280 × 720 | 1920 × 1080 |
| QHD 2560 × 1440, DPR 1 | 640 × 360 | 1920 × 1080 | 2560 × 1440 |
| UHD 3840 × 2160, DPR 1 | 640 × 360 | 3200 × 1800 | 3840 × 2160 |
| 1440 × 900 CSS, DPR 2 | 640 × 360 | 2560 × 1440 | 2560 × 1440 |
| 1344 × 840 CSS, DPR 1,25 | 640 × 360 | 1280 × 720 | 1280 × 720 |
| Điện thoại 393 × 851 CSS, DPR 2,75 | 640 × 360 | 960 × 540 | — |
| Điện thoại 320 × 568 CSS, DPR 1 | 640 × 360 | 288 × 162 | — |

Trước nâng cấp, CSS phóng cùng một Canvas 640 × 360. Ví dụ, ở ba cửa sổ desktop DPR 1, hình được hiển thị trong vùng khoảng 1268 × 713,25 CSS pixel. Bản nâng cấp chọn bộ đệm theo pixel vật lý và giữ tỷ lệ 16:9. Cửa sổ giữ chỗ cho giao diện và căn giữa phần hình theo hệ số nguyên khi đủ chỗ.

Mô phỏng dùng vùng nhìn 320 × 180 đơn vị và bước thời gian cố định 60 Hz như trước. Bộ đệm trung gian vẽ ở hệ số 1, 2 hoặc 3, rồi chép sang Canvas hiển thị theo nearest-neighbor. Chế độ 4K dùng ảnh trung gian 960 × 540 với hệ số chép 4 lần. Cả hai Canvas tắt làm mịn ảnh. Khung quá nhỏ dùng thu nhỏ nearest-neighbor. Nhân vật và camera nội suy giữa hai bước mô phỏng, rồi căn tọa độ theo lưới bộ đệm.

## Kiểm kê thư mục assets

Đã quét 86 tệp gồm 84 PNG, một manifest JSON và bản JavaScript đồng bộ phục vụ `file://`. Trong 84 PNG có 76 ảnh chứa pixel trong suốt. Tám ảnh bầu trời có nền đặc. Tổng dữ liệu PNG tăng từ 539.003 lên khoảng 1,53 MB. Không có SVG, WebP hoặc ảnh tải từ xa lúc chạy.

| Tài nguyên nâng cấp | Ảnh trước → sau | Khung trước → sau | Chi tiết |
| --- | --- | --- | --- |
| `traveler.png` | 960 × 484 → 1680 × 847 | 48 × 44 → 84 × 77 | Idle và walk lấy lại pixel gốc của GIF OPP. Các trạng thái hành động dùng lại tư thế nguồn với chân căn chung. |
| `green.png`, `blue.png`, `red.png` | 864 × 270 → 1440 × 756 mỗi ảnh | 72 × 54 → 144 × 108 | Dùng PNG nguồn 680 × 472 mỗi frame của pzUH. Đi bộ có 10 frame riêng, chạy 8 frame, nhảy và rơi cắt từ chuỗi gốc. Yên có tọa độ theo từng frame. |
| `water.png` | 128 × 32 → 128 × 64 | 32 × 32 | Tách mặt nước và nước sâu để lấy mẫu ô vuông. Dung nham dùng vùng cắt 32 × 24, vẽ đúng tỷ lệ. |
| `tiles-village.png` | 352 × 32 → 352 × 32 | 32 × 32 | Dọn viền xanh từ màu nền gốc bằng alpha. |

Nguồn và giấy phép gốc vẫn được ghi ở [ASSET_LICENSES.md](ASSET_LICENSES.md).

### Ảnh nên thay bằng bản có chi tiết gốc cao hơn

| Ưu tiên | Tệp hiện có | Kích thước đang dùng | Bản thay thế đề xuất |
| --- | --- | --- | --- |
| Cao | `sky-*.png`, `layer-*.png` | 40 ảnh, 384 × 208 mỗi ảnh | Vẽ lại ở 1152 × 624 nếu muốn thêm chi tiết ở lớp nền, giữ đường nối ngang và đặt mật độ 3. |
| Cao | `tiles-village.png`, `tiles-jungle.png`, `tiles-cave.png`, `tiles-beach.png`, `tiles-reef.png`, `tiles-snow.png`, `tiles-volcano.png`, `tiles-castle.png` | Atlas 352 × 32, ô 32 × 32 | Vẽ thêm chi tiết nguyên bản ở ô 48 × 48, giữ cạnh nối. Trò chơi vẫn đặt mỗi ô ở 16 đơn vị vật lý. |
| Cao | `wing.png`, `aqua.png`, `guardian.png`, `forge.png`, `regent.png` | Ô thú cưỡi 72 × 54, ô boss 72 × 80 | Dùng khung trong suốt 144 × 108 cho thú cưỡi và 144 × 160 cho boss, giữ neo chân và neo yên. |
| Vừa | `bat.png`, `beetle.png`, `fish.png`, `hopper.png` | Ô 54 × 40, 48 × 38, 44 × 32, 48 × 44 tương ứng | Vẽ frame ở mật độ gấp đôi với nét viền và chi tiết riêng. |
| Vừa | `gate-open.png`, `gate-closed.png`, `water.png`, `lava.png`, `fruit.png`, `axe.png`, `spear.png`, `sling.png`, `pearl.png`, `egg*.png`, `climb.png`, `fern.png`, `jungle-plant.png`, `mushroom.png`, `blue-mushroom.png` | Cổng 45 × 69, ô nước 32 × 32, phần dùng của dung nham 32 × 24, biểu tượng và cây nhỏ rộng 15–30 pixel | Ưu tiên bản trong suốt vẽ mới cho cổng, mặt nước và các biểu tượng nếu cần cận cảnh. |

Phóng nearest-neighbor giữ rìa pixel của ảnh hiện tại. Chi tiết bổ sung trong bảng cần được vẽ hoặc lấy lại từ ảnh nguồn. Các clip ghép tư thế cần vẽ riêng được mô tả trong [MISSING_ASSETS.md](MISSING_ASSETS.md).

## Kết quả kiểm thử

- Edge headless xác nhận đúng kích thước bộ đệm trong bảng. Đã đối chiếu cụm pixel đầu ra với pixel bộ đệm trung gian ở các tỷ lệ phóng nguyên. Trong cùng một trang, chuyển DPR 1 → 2 tự đổi chiều rộng bộ đệm từ 1280 lên 2560.
- Đã kiểm tra 84 PNG, tọa độ frame, các trạng thái chuyển động của người và thú cưỡi, nội suy hai trục camera, lựa chọn tự động trên điện thoại giả lập, ba preset và lưu preset qua lần tải lại. Đã chụp để rà cả tám khu vực.
- Chạy offline qua tám khu vực và ba boss, kiểm tra tải lại giữa hành trình, Game Over, Retry, bàn phím và cảm ứng đa điểm giả lập. Không ghi nhận lỗi JavaScript, tài nguyên tải thất bại hay xuyên ô đặc trong tuyến kiểm thử.
- Sửa lỗi tải lại trang khi đang ở Cài đặt mở từ màn tiêu đề có thể lưu nhầm trạng thái khởi tạo. Đã kiểm tra cả khi chưa có bản lưu và khi đã có bản lưu ở hang động.
- Lấy mẫu thời gian giữa các khung bằng `requestAnimationFrame`. Trước nâng cấp, trung vị ở cửa sổ Full HD, cửa sổ 4K và điện thoại giả lập đều khoảng 16,7 ms. Sau nâng cấp, trung vị vẫn khoảng 16,7 ms ở cửa sổ Full HD, 4K toàn màn hình và điện thoại giả lập. 4K toàn màn hình ở làng có p95 khoảng 17,1 ms. Một mẫu 122 khoảng khung ở núi lửa, preset Ultra và 4K toàn màn hình, có trung vị 16,7 ms, p95 17 ms và một khoảng trên 25 ms.
- Mốc hiệu năng phản ánh máy kiểm thử và các cảnh đã đo. Chưa đo trên điện thoại thật, Safari hoặc GPU cấp thấp.
