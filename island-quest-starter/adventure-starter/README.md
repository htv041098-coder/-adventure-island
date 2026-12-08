# Island Quest · Ash & Tide

Game phiêu lưu đi cảnh 2D phát triển từ mã mẫu Island Quest trong thư mục này. Game có tám khu vực liên thông, mười bạn đồng hành, mười một vũ khí, hai bảo vật và ba boss nhiều giai đoạn. Game dùng PNG, đến năm lớp parallax và Canvas 16:9 hỗ trợ High DPI. Nhạc chiptune và hiệu ứng âm thanh được tổng hợp bằng Web Audio.

## Chơi

Mở trực tiếp `index.html` rồi chọn **Chơi Đảo Hồi Sinh** hoặc **Chơi tuyến gốc**. Giữ nguyên `assets/` và `js/` bên cạnh `index.html`, `game.js` và `style.css`. Có thể chạy bản cục bộ khi ngắt mạng. Game sử dụng HTML, CSS và JavaScript thuần, không có bước build, tài khoản, máy chủ ứng dụng hay CDN.

### Chiến dịch Đảo Hồi Sinh

| Màn | Mục tiêu chính | Mục tiêu phụ |
| --- | --- | --- |
| Vụ rơi trên đảo | Tìm ba lô, lấy nước và dò tín hiệu của Linh | Lấy túi sơ cứu trên gò đá |
| Khu rừng săn mồi | Theo dấu chân, vượt cuộc phục kích và tìm Linh | Nhặt bộ đàm phụ để nghe tần số nội bộ |
| Phòng thí nghiệm bỏ hoang | Lấy chìa khóa, cấp điện và mở buồng giam | Đọc hồ sơ hồi sinh trên tầng bảo trì |
| Đầm lầy tử thần | Lấy cầu chì và cuộn dây, vượt con khổng lồ rồi tháo lõi | Kiểm tra bè cứu hộ |
| Căn cứ trung tâm | Lấy mã khởi động rồi dùng đúng điểm tương tác để cứu nhóm hoặc rời đi | Nghe bản ghi về đàn săn mồi |
| Cuộc trốn chạy cuối cùng | Đến máy bay trước khi hết giờ. Nhánh cứu người cần bảo vệ hai trạm tập kết | Bật đèn hiệu đường băng |

Nhấn **D** hoặc nút **Tương tác** ở các dấu nhiệm vụ. Dấu vàng chỉ mục tiêu chính, dấu xanh chỉ mục tiêu phụ. **M** xem mục tiêu cả màn, **I** xem các mốc đã hoàn thành. Ở màn cuối, nhánh cứu người có 75 giây và hai trạm tập kết. Nhánh đi một mình có 55 giây và lối thoát gần hơn. Hết giờ dẫn đến kết thúc mắc kẹt. Đồng hồ dừng khi mở menu và thời gian còn lại được lưu cùng nhánh đã chọn.

Chiến dịch có nút **Tiếp tục Đảo Hồi Sinh** và dùng ô lưu riêng. Cảnh hiện trường, buồng giam và điểm lên máy bay dùng các đạo cụ, địa hình và sprite hiện có. Nếu cần minh họa riêng trong tương lai, có thể bổ sung `assets/expedition/wreck.png`, `assets/expedition/lab-console.png` và `assets/expedition/escape-plane.png` vào manifest.

| Phím | Thao tác |
| --- | --- |
| ←/→ | Di chuyển |
| Giữ ↑/↓ | Leo dây hoặc thang, bơi lên hoặc lặn |
| Space | Nhảy hoặc bơi lên |
| A | Dùng vũ khí khi đi bộ. Khi cưỡi, dùng đòn riêng của khủng long |
| S | Kỹ năng bạn đồng hành. Giữ để bay khi cưỡi Gió |
| F | Vận lực và dùng tuyệt kỹ của thú cưỡi cấp 3. Nút tương ứng hiện trên điện thoại |
| D | Tương tác với cổng hoặc chợ. Ở chỗ khác, xuống hoặc cưỡi lại bạn đồng hành gần nhất |
| Q | Đổi vũ khí khi đi bộ |
| M / I | Mở bản đồ / túi đồ |
| Esc | Tạm dừng hoặc quay lại game |

Trên điện thoại, dùng D-pad cùng các nút **Nhảy**, **Đánh**, **Kỹ năng** và **Tương tác**. Chạm **Túi đồ** để chọn vũ khí hoặc bạn đồng hành. Trên bản đồ, chọn điểm đã khám phá để xem mục tiêu gợi ý của khu vực.

**Chợ đảo** nằm gần lối vào chính của cả tám khu vực. Đứng cạnh quầy có mái sọc và nhấn **D** hoặc **Tương tác**. Chọn mục **Vũ khí** hoặc **Khủng long**. Mặt hàng mới tùy khu vực, còn đồ đã sở hữu có thể nâng cấp ở mọi chợ. Mua lần đầu được cấp 1, mua lại được cấp 2 với giá gốc, và lần tiếp theo lên cấp 3 với giá gấp đôi. Sau mỗi lần mua, game tự trang bị và lưu cấp cùng số táo. Phím **Q** đổi vũ khí. **Túi đồ** hiển thị cấp của từng món và bạn đồng hành.

Giữ **A** hoặc đánh liên tiếp để nối combo. Khủng long cấp 2 có chuỗi 2–3 đòn và kỹ năng nguyên tố. Cấp 3 có 3–5 đòn, dáng tiến hóa và tuyệt kỹ riêng. HUD báo lúc vận lực và thời gian hồi của **F**. Khi cưỡi, sát thương và hiệu ứng lấy từ thú cưỡi. Vũ khí trong túi dùng khi đi bộ.

| Thú cưỡi | Chiêu và cách dùng |
| --- | --- |
| Rêu | **A** cắn. **S** gầm để ngắt đòn quái thường và làm chậm boss. |
| Sương, Than, Móng Lướt và Sấm Lam | Mở đầu bằng cú cắn khi nhấn **A**. Sương vẫn có thể bắn băng bằng **↓ + A**. |
| Than cấp 2–3 | **S** để hít hơi rồi phun lửa hình nón. Lửa bị địa hình chặn, gây thiêu đốt và để lại đốm lửa trên nền ở cấp 3. Giữ **↓ + S** để gầm, ngắt đà tấn công của quái thường và làm chậm boss. |
| Than và Triều cấp 3 | Đòn cắn trong chuỗi **A** có thể ghì rồi nuốt quái nhỏ ít máu, hồi tối đa 1 máu. Khi Triều đang bơi, dùng **↓ + A** để cắn ngay. |
| Sừng Hổ Phách | **A** thúc sừng. **S** lao tới húc ở cả ba cấp. Từ cấp 2, dùng **↓ + S** để dậm đất. **F** ở cấp 3 tạo Địa Chấn và phá được đá đặc biệt. |
| Gai Mộc cấp 2–3 | **S** dậm đất. Sóng chỉ phát khi chân chạm nền rồi lan theo mặt nền. |
| Giáp Ngọc và Gió cấp 2–3 | Giáp Ngọc đập đất trong combo **A**. Gió đập cánh vào cả hai phía khi mở combo **A**. |

Vũ khí có tên, hình và cơ chế riêng theo cấp. Ví dụ Rìu Thép ném hai lưỡi, rìu cấp 3 xuyên quái và tạo sóng. Cung cấp 2 bắn theo hình quạt và cấp 3 gọi mưa tên. Boomerang quay về, cấp cao có thể ném hai hướng hoặc tìm mục tiêu. Búa cấp cao tạo sóng chấn động hoặc nổ điện. Cấp trang bị tiếp tục dùng định dạng lưu hiện tại.

Khi đang cưỡi, đáp từ trên xuống trúng đầu quái để nảy lên. Cú đạp gây **3 / 4 / 5 sát thương** ở cấp **1 / 2 / 3**. Đòn cắn, thúc sừng và quét đuôi tính tầm đến mép thân quái và bị tường chặn.

Sấm Lam có thể mua ở Đỉnh Sương Trắng hoặc Thành Nhật Thực, cũng có trứng trên nền cao phía đông của Đỉnh Sương Trắng. Giữ **↓** và đánh khi Gió đang ở trên không để bổ nhào, hoặc khi Triều đang bơi để cắn. Địa Chấn của Sừng Hổ Phách có thể phá tảng đá đặc biệt trên nền trong Hang Hổ Phách.

Giỏ táo cho 3 táo và hồi tối đa 1 máu. Tim hồi tối đa 2 máu và có thể để dành khi đang đầy máu. Đánh bại quái thường cũng nhận táo để mua và nâng cấp.

**Rìu Đá Xoáy** bay theo vòng cung. **Cầu Lửa Hổ Phách** bay xa hơn và nảy một lần khi chạm mặt trên của nền đặc. Rìu dùng để mở cổng vẫn nằm trên tán cây trong rừng. Hai kiểu đòn lấy cảm hứng từ [Hudson’s Adventure Island](https://www.youtube.com/watch?v=v_C-Yql7bHg).

**Sừng Hổ Phách** nở từ trứng trên nền có dây leo sau vực đầu tiên trong Rừng Tán Biếc. **Giáp Ngọc** nở từ trứng trên nền gần giữa Vịnh Vỏ Ốc. Nhấn **S** để chặn đòn địch trong chốc lát. Vực và dung nham vẫn gây sát thương.

**Móng Lướt** ở trên nền cao phía cuối Rừng Tán Biếc. **A** cắn, **S** vồ tới trước. **Gai Mộc** ở trên nền tuyết phía đông Đỉnh Sương Trắng. **A** quét đuôi cả hai phía, **S** dựng giáp tạm thời ở cấp 1. Cả hai cũng có trong mục Khủng long của chợ tại khu vực gặp chúng. Raptor Rình và Cá Sấu Đầm vồ sau khi hiện dấu cảnh báo. Quái Phun Bào Tử đứng lấy đà rồi nhả đạn. Các sinh vật này lấy ý tưởng từ [video về The Isle](https://www.youtube.com/watch?v=_irGeNZKRUI).

Bấm **Toàn màn hình** để dùng toàn bộ vùng 16:9 trên màn Full HD, QHD hoặc 4K. Trong cửa sổ, game ưu tiên tỷ lệ phóng nguyên theo pixel vật lý. Màn hẹp hơn một khung chơi dùng nearest-neighbor với tỷ lệ thu nhỏ vừa màn hình.

Trong **Cài đặt** có ba mức chất lượng **Thấp (Low)**, **Cao (High)** và **Tối đa (Ultra)**. **Tự động** chọn trong ba mức dựa trên màn hình, loại điều khiển và thông tin phần cứng trình duyệt cung cấp. Low vẽ ba lớp nền và giới hạn hạt. High vẽ bốn lớp với ánh sáng môi trường và bóng. Ultra thêm tiền cảnh, ánh phản chiếu và nhiều hạt hơn. Có thể tắt riêng hạt và rung camera.

Tiến trình lưu tự động khi đổi khu vực, nhặt vật phẩm, thay đổi máu, hạ boss và theo chu kỳ trong lúc chơi. Có thể lưu ngay từ menu **Tạm dừng**. **Chơi tiếp** khôi phục khu vực, vị trí, máu, trang bị, vật phẩm, bạn đồng hành và các mốc khám phá. Khi đang rơi khỏi bản đồ, game lưu ở điểm đứng an toàn gần nhất. Cài đặt tiếng Việt, tiếng Anh và âm lượng lưu riêng. Nếu trình duyệt giới hạn `localStorage` cho địa chỉ `file://`, có thể mở qua một máy chủ tĩnh cục bộ, chẳng hạn chạy `python -m http.server 8000` từ thư mục game rồi vào `http://localhost:8000`. Bản lưu thuộc trình duyệt và địa chỉ truy cập đang dùng.

## Chỉnh sửa

- `index.html` và `style.css` định nghĩa khung chơi, giao diện và điều khiển cảm ứng.
- `game.js` điều phối phiên chơi. `js/loop.js` chạy mô phỏng cố định 60 bước mỗi giây.
- `js/input.js`, `js/collision.js`, `js/physics.js` và `js/camera.js` xử lý đầu vào, va chạm, chuyển động và camera.
- `js/world-data.js` định nghĩa chiều rộng, bảng màu, vị trí trên bản đồ thế giới, địa hình, vật phẩm, địch và cổng. Tọa độ nội dung tính theo ô 16 pixel. Ví dụ, `platforms: [[8, 10, 6]]` đặt một nền dài 6 ô tại cột 8, hàng 10. Cổng có dạng `[cột cổng, khu vực đích, cột đến, điều kiện tùy chọn]`.
- `js/expedition-data.js` chứa sáu bản đồ Đảo Hồi Sinh, mục tiêu, lời thoại, điều kiện, phục kích và kết thúc. `js/expedition.js` gắn các mốc nội dung vào tương tác, mô phỏng và bản lưu sẵn có.
- `js/combat-data.js` chứa combo, nguyên tố, tuyệt kỹ và thời lượng từng pha. `js/combat-motion.js` điều khiển lấy đà, chạm đòn và hồi thế. `js/combat.js` xử lý đòn diện rộng, trạng thái và quỹ đạo theo từng cấp. `js/evolution-art.js` vẽ dáng tiến hóa của thú cưỡi và hình cầm vũ khí theo cấp.
- `js/tilemap.js` biên dịch dữ liệu thành lưới ô. `#` là khối đặc, `=` là nền một chiều, `H` là điểm leo, `^` là dung nham. Nước có lớp riêng để nền san hô vẫn giữ va chạm.
- `js/world.js` nạp khu vực. `js/player.js`, `js/dinosaur.js`, `js/enemy.js`, `js/boss.js` và `js/inventory.js` chứa cơ chế và cấu hình thực thể.
- `js/display.js` tính bộ đệm Canvas theo `devicePixelRatio` và căn khung 16:9 theo lưới pixel vật lý. Camera và render nội suy theo tọa độ game. Hitbox và ô địa hình vẫn dùng đơn vị mô phỏng cũ.
- `js/assets.js` nạp trước PNG, chọn frame và vẽ sprite từ điểm neo. `js/render.js` quản lý parallax, auto-tiling và vẽ trong vùng camera. `js/graphics.js` chứa ba mức chất lượng, bộ hạt tái sử dụng, bóng và ánh sáng.
- `assets/manifest.json` ghi đường dẫn, kích thước, mật độ sprite, hình chữ nhật cắt, clip và điểm neo yên cưỡi. Có thể đặt `density` cho ảnh hậu cảnh có nhiều mẫu hơn trên mỗi đơn vị game. Sau khi sửa manifest, chạy `node tools/sync-assets.cjs` từ thư mục game để kiểm tra PNG và cập nhật bản JavaScript dùng được với `file://`.
- `js/ui.js`, `js/audio.js` và `js/save.js` phụ trách giao diện song ngữ, âm thanh và dữ liệu lưu.
- [Nguồn và giấy phép](ASSET_LICENSES.md) ghi các gói đồ họa đang được dùng. [Asset còn thiếu](MISSING_ASSETS.md) mô tả các animation cần sprite vẽ riêng và cách chuẩn bị sheet.

## Triển khai

### GitHub Pages

Game chạy trực tiếp bằng HTML, CSS, Canvas 2D và JavaScript. Workflow [GitHub Pages](../../.github/workflows/pages.yml) kiểm tra JavaScript và manifest rồi đóng gói thư mục game thành gốc website. Các đường dẫn tương đối hoạt động cả khi Pages phục vụ dưới đường dẫn tên repository.

Trong **Settings → Pages**, chọn **GitHub Actions** làm nguồn triển khai. Workflow chạy khi push lên `main` hoặc khi chọn **Run workflow** trên tab **Actions**. Địa chỉ chơi xuất hiện trong **Settings → Pages** sau khi job triển khai thành công.

[Tài liệu GitHub Pages về nguồn xuất bản](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

### cPanel

1. Nén nội dung thư mục game thành ZIP. Đặt `index.html` ở cấp ngoài cùng của ZIP.
2. Vào **Files → File Manager**, rồi mở thư mục gốc của miền, thường là `public_html` cho miền chính. Có thể tạo thư mục con như `island-quest` để cài cạnh website hiện có.
3. Chọn **Upload**, tải ZIP lên, rồi dùng **Extract** để giải nén tại thư mục đã chọn.
4. Mở miền hoặc đường dẫn con tương ứng và thử **Chơi mới**. Kiểm tra `assets/` và `js/` nằm cùng cấp với `index.html` nếu trình duyệt báo thiếu tệp.

[Tài liệu File Manager của cPanel](https://docs.cpanel.net/cpanel/files/file-manager/)

## Kết quả kiểm thử

| Hạng mục | Kết quả |
| --- | --- |
| Chạy offline | Edge trên Windows mở `index.html` trực tiếp khi mạng bị tắt trong phiên kiểm thử. Không có lỗi JavaScript, lỗi console hoặc tài nguyên tải thất bại trong các luồng đã chạy. |
| Tuyến chơi | Kiểm thử tự động trong Edge đi đủ tám khu vực bằng tín hiệu điều khiển của game, kiểm tra khóa cổng đầu game, lấy đủ năm trứng và bốn vũ khí, hạ cả ba boss qua từng giai đoạn và tới màn chiến thắng. |
| Vật lý | Kiểm tra điểm đáp nền ở tám khu vực. Trên tuyến chơi đã chạy, không phát hiện nhân vật chồng lên ô địa hình đặc. Đã qua vực, leo, bơi và băng qua dung nham. |
| Lưu và giao diện | Tải lại giữa hành trình khôi phục chính xác vị trí, máu, túi đồ và các mốc đã đi qua. Đã kiểm tra tải lại màn chiến thắng, Game Over, Thử lại, đổi ngôn ngữ, thanh âm lượng và các menu. |
| Điều khiển | Phím thật trong trình duyệt và cảm ứng đa điểm giả lập, giữ di chuyển trong lúc nhảy và nhả từng ngón độc lập. Đã kiểm tra bố cục điện thoại dọc và ngang. Web Audio khởi động sau thao tác người chơi. |
| Chợ và kỹ năng | Edge qua địa chỉ LAN đã kiểm tra tám điểm chợ, mua vũ khí bằng táo, rìu vòng cung, cầu lửa nảy, hai trứng mới, cú húc, lá chắn và tải lại tiến trình. |
| Chiêu theo từng động tác | Edge qua LAN đã kiểm tra cắn, giữ mồi, ngắt chiêu, tiếng gầm với quái thường và boss, lửa bị tường chặn, sóng dậm dừng ở vực, đá vỡ khi địa chấn và nút kỹ năng cảm ứng giả lập. |
| Bản nâng cấp | Đã mua và tải lại vũ khí cùng khủng long cấp 3, kiểm tra giá và chặn mua quá cấp, nhặt giỏ và tim, nhận táo khi hạ quái, thử nhảy đệm và đi lại qua tám khu vực đến boss cuối. |
| Đòn của thú cưỡi | Edge qua LAN đã kiểm tra cả chín đòn thường, quay lại vũ khí sau khi xuống cưỡi, trứng và bản lưu của hai thú cưỡi mới, cùng cú vồ và đạn của ba loại quái mới. |
| Tiến hóa và tuyệt kỹ | Edge kiểm tra 30 cấu hình khủng long, 33 cấu hình vũ khí, 10 tuyệt kỹ, nút cảm ứng và hồi chiêu, boomerang quay lại, kháng đóng băng của boss, đá phá được và bản lưu cấp 3. |
| Đồ họa và hiệu năng | Đối chiếu bộ đệm trước/sau, DPR, pixel nearest-neighbor, animation, cảnh chụp cả tám khu vực và thời gian khung hình trong [báo cáo hiển thị](DISPLAY_REPORT.md). |

Chưa kiểm thử trên điện thoại vật lý hoặc Safari.
