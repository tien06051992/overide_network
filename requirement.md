# Overide network tools

## Business requirement
- Tool có thể bắt tất cả request theo config và redirect internal qua url mới theo config
- Bắt tất cả API được gọi bằng Fetch, Axios, XMLHttpRequest....v....v...
- What DOM và DOM change xem có static file nào match pattern config hay không, nếu match thì xóa tag "script" hoặc "styles" đó đi. Tạo tag mới với url mới đc replace theo config pattern 
- Về overview tôi muốn nó có function giống với repo này: https://github.com/kylepaulsen/ResourceOverride/tree/mv3 nhưng UI tinh gọn hơn hiện lên UI của web hiện tại luôn.
- Có lưu lại tất cả rule config trong localStorage và tự động load lại khi bật tool

## Technical requirement
- Công ty tôi không cho cài extension nên chỉ có thể viết thành 1 script và sau đó build thành bookmark, sau khi click book mark thì auto excutescript để UI hiện ra
- Chỉ sài JS thuần cho nhẹ vì build bookmark url giới hạn ký tự
- Hãy tách ra từng file nhỏ single responsibility sau đó dùng tool script như webpack, gulp cái nào đơn giản thì chọn
- Để sau khi tui run: yarn build: thì project build ra thư mục dist 3 files: overide_network.js, overide_network.min.js, overide_network_bookmarklet.min.js

## Planning
Mục tiêu: Xây một script (chạy qua bookmarklet) có UI nhẹ, cho phép cấu hình luật override để:
- Redirect request động (fetch, axios, XHR) sang URL mới theo rule.
- Theo dõi DOM thay đổi, thay thế các static asset (script, link stylesheet) theo pattern -> remove tag cũ, inject tag mới.
- Lưu cấu hình vào localStorage và tự động load lại khi bật tool.

### 1) Phạm vi & giả định
- Chỉ dùng JS thuần, không phụ thuộc framework runtime. UI nhẹ, tự dựng bằng DOM API + Shadow DOM.
- Không cài extension; toàn bộ tính năng khởi chạy từ bookmarklet.
- Rule pattern hỗ trợ: Glob đơn giản ("*" và "**") và Regex tùy chọn. Có thể khai báo dạng: type: "glob"|"regex".
- Redirect áp dụng cho fetch, XMLHttpRequest, axios (axios dùng fetch/XHR nên được bao phủ). Không can thiệp WebSocket.
- Tương thích Chrome/Edge hiện đại; Safari/Firefox ưu tiên sau (khả thi vì API chung).

### 2) Output/Deliverables
- dist/overide_network.js: bundle không minify, có banner.
- dist/overide_network.min.js: bản minified để nhúng trực tiếp.
- dist/overide_network_bookmarklet.min.js: chứa chuỗi bookmarklet (javascript:(function(){...})()) sẵn dùng.

### 3) Kiến trúc & mô-đun
- core/patchers/
	- fetchPatcher: monkey-patch window.fetch, áp dụng rule redirect trước khi gửi.
	- xhrPatcher: patch XMLHttpRequest.open/send, áp dụng rule redirect.
- core/dom/
	- domWatcher: MutationObserver theo dõi thêm/sửa DOM; tìm <script>, <link rel="stylesheet"> theo rule; remove & inject mới.
	- assetInjector: tiện ích tạo thẻ script/link mới, đảm bảo async/defer tương đương.
- core/rules/
	- rulesEngine: đánh giá rule theo thứ tự ưu tiên; hỗ trợ stopOnMatch.
	- matchers: globMatcher, regexMatcher; hỗ trợ nhóm bắt (regex) và thay thế ${1}…
	- schema: định nghĩa kiểu Rule: { id, name, enabled, type: "redirect"|"asset", patternType: "glob"|"regex", pattern, replace, targetAttrs?, priority, stopOnMatch }
- core/storage/
	- localStore: load/save rules, settings (localStorage key: ON_OVERRIDE_RULES_V1, ON_SETTINGS_V1)
- ui/
	- overlay: Panel nổi gọn, nằm trong Shadow DOM để tránh xung đột CSS; có toggle mở/đóng.
	- views: list rules, form add/edit (Enabled, From, To), bật/tắt tool, bật/tắt từng patcher. Không có name/search/import/export.
	- overridesList: danh sách các override theo thời gian thực (type + time, From, To). Có Clear; không Copy All, không Rule.
- core/state/
	- appState: bật/tắt global, cleanup/unpatch an toàn.
- utils/
	- url: parse/join, applyReplace(template, groups)
	- glob: globToRegex
	- log: debug flag

Luồng chính:
1) Bookmarklet khởi tạo -> mount UI overlay + load rules từ localStorage.
2) Khi bật tool: apply patchers (fetch, XHR) và start domWatcher.
3) Mọi request đi qua rulesEngine để redirect; DOM thay đổi -> asset rules xử lý thay thế.
4) Tắt tool: unpatch tất cả, dừng observer, giữ UI để có thể bật lại.

### 4) Thiết kế Rule (đề xuất)
- Redirect rule:
	- fields: name, enabled, patternType, pattern, replace, priority, stopOnMatch.
	- Ví dụ glob: pattern: "https://api.example.com/v1/**", replace: "https://internal.local/v1/$1"
	- Ví dụ regex: pattern: "^https://cdn\\.x.com/(.*)$", replace: "https://cdn.dev/$1"
- Asset rule:
	- áp cho <script src> và <link rel="stylesheet" href>.
	- fields tương tự; thêm targetAttrs?: { rel?: "stylesheet"|..., as?: ... } khi inject link/script mới.
	- Nếu match: remove node cũ (lazy: sau khi node inserted nhưng trước khi thực thi nếu có thể), inject node mới với URL đã replace.

Ưu tiên & xử lý nhiều rule:
- Sort theo priority tăng dần; nếu rule có stopOnMatch=true thì dừng sau match.

### 5) UI tối giản
- Nút floating (draggable) mở panel.
- Panel gồm:
	- Toggle Enable/Disable tool
	- Tabs: Rules | Settings | Logs
	- Rules: danh sách, search, bật/tắt, Add/Edit/Delete, Import/Export JSON
	- Settings: autoStart, verboseLog, safeMode (chỉ log, không override)
	- Logs: hiển thị item gần nhất (match/miss, old->new URL)

### 6) Build & Bundle
- Chọn: Webpack (đơn giản, 1 config) + TerserPlugin.
- Output UMD/IIFE để chạy trực tiếp trên trang.
- Postbuild script Node tạo bookmarklet từ file min.js: bọc IIFE và prepend "javascript:"; encode an toàn ký tự cần thiết.
- Scripts dự kiến:
	- "build": webpack --mode=development
	- "build:min": webpack --mode=production
	- "build:bookmarklet": node scripts/make-bookmarklet.js dist/overide_network.min.js > dist/overide_network_bookmarklet.min.js
	- "build:all" (alias "yarn build"): chạy tuần tự 3 bước trên.

Lưu ý kích thước bookmarklet:
- Giữ dưới ~100–150KB min (đa số trình duyệt vẫn OK). Nếu vượt, cân nhắc loader ngắn tải script từ URL tĩnh (chỉ khi được phép).

### 7) Kiểm thử
- Unit: matchers (globToRegex, regex replace), rulesEngine, url utils.
- Integration: patch fetch/XHR trong sandbox page; DOM watcher với fixture HTML.
- Manual: trang demo local với vài script/link & API giả để thấy thay thế/redirect.

### 8) Milestones & ước lượng
1) Skeleton + storage + schema (0.5d)
2) RulesEngine + matchers (0.5d)
3) Fetch/XHR patchers (0.5–1d)
4) DOM watcher + injector (0.5–1d)
5) UI overlay tối giản (1d)
6) Build pipeline (webpack + bookmarklet) (0.5d)
7) Tests + demo + polish (0.5–1d)
→ Tổng: ~4–5 ngày làm việc

### 9) Rủi ro & giảm thiểu
- Kích thước bookmarklet lớn: tối ưu code, tree-shake, tránh lib nặng; fallback loader nếu được.
- Thứ tự thực thi script gốc: một số script inlined chạy trước khi observer xử lý; cung cấp "safeMode/logOnly" để kiểm tra pattern, và hot reload lại trang sau khi bật tool.
- CORS khác domain sau redirect: tool chỉ thay URL phía client; nếu đích không cho CORS sẽ fail -> cảnh báo trong Logs.
- Xung đột với patcher khác trên trang: dùng Symbol flags, idempotent patch, unpatch an toàn.
- Axios phiên bản tự polyfill: phủ cả fetch & XHR để bao quát.

### 10) Câu hỏi mở
- Pattern ưu tiên dùng Glob hay Regex mặc định? (đề xuất: Glob mặc định, Regex optional)
- Có cần hỗ trợ rule theo method (GET/POST) hoặc header không? (mở rộng: method, header match)
- Có cần import/export file JSON qua download/upload không, hay chỉ clipboard?
- Có yêu cầu hỗ trợ Firefox/Safari ngay không?

### 11) Bước tiếp theo
- Xác nhận schema Rule & UI scope.
- Khởi tạo repo cấu trúc thư mục src/ như trên + webpack config + script bookmarklet.
- Implement rulesEngine + matchers trước, sau đó patchers, rồi DOM watcher, cuối cùng UI.
- Giao bản demo sớm (milestone 3–4) để xác nhận tính năng cốt lõi trước khi làm UI.

### 12) UI Final (Acceptance)
- Theme: Header bar màu xanh #88E788; vùng nội dung nền trắng, chữ đen; nút nổi màu xanh hài hòa.
- Overlay:
	- Nút ON nổi (draggable) để mở/đóng panel; header có nút ➖ (Minimize) và ✖ (Close).
	- Tabs: Rules, Overridden.
- Rules:
	- List: mỗi rule hiển thị chip trạng thái On (xanh)/Off (đỏ) + from/to; nút Toggle, Delete.
	- Không có name, search, import/export.
	- Add Rule: mở form inline với 3 trường: Enabled (On/Off), From, To; Save/Cancel.
	- Toggle trong card đổi màu chip tương ứng.
- Overridden (real-time):
	- Dạng danh sách dọc; mỗi item gồm type (assets|fetch) + thời gian, và 2 block From/To có wrap nội dung; có Clear, không Copy.
- Khả năng wrap: From/To xuống dòng theo chiều rộng container; không cần scroll ngang.
