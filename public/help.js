function hint(how,example){
 return '<small class="fieldhelp">'+esc(how)+(example?'<em><b>Ví dụ</b> · '+esc(example)+'</em>':'')+'</small>'
}
function stepHelp(l,i){
 if(l.id===1)return [
 hint('Viết điều khách thực sự nói trước. Sang câu sau, dùng “Tôi đoán…” để ghi điều bạn cần hỏi lại.','6 trong 10 đoạn chat được xem có câu hỏi về giờ giao. Tôi đoán khách lo nhận cơm muộn.'),
 hint('Ghi phép chia, đơn vị và ý nghĩa của kết quả. Làm tương tự cho mục tiêu rồi nêu điều cần xác minh.','Hiện tại, 12 đơn / 40 lượt hỏi = 30%. Nếu vẫn có 40 lượt hỏi thì 18 đơn tương ứng bao nhiêu phần trăm?'),
 hint('Viết như đang xin quản lý duyệt một việc. Nêu ai làm gì, khi nào báo lại và khi nào phải dừng.','Tôi đề xuất thử ghi giờ giao trên thực đơn trong 7 ngày. Trước khi đăng, đội giao hàng cần xác nhận…')
 ][i]
 const s=l.steps[i].toLowerCase()
 const rules=[
 [/^(?:hãy )?tính |phép tính|chia cho|nhân từng|quy đổi/,'Ghi số đầu vào, công thức, kết quả kèm đơn vị và một câu giải thích con số đó.','Nếu có 5 đơn từ 20 lượt hỏi thì tỷ lệ chốt là 5 / 20 = 25%.'],
 [/so sánh|so với|đối chiếu/,'Đặt hai phương án cạnh nhau theo cùng tiêu chí và cùng kỳ. Nêu điểm khác biệt làm bạn thay đổi quyết định.','Cùng 10 lượt hỏi, A chốt 2 đơn, B chốt 3. Cần kiểm tra thêm giá trị đơn.'],
 [/tiêu đề|thông điệp|lời thoại|câu mở|kịch bản|viết câu|câu hỏi mở/,'Viết nguyên văn câu bạn sẽ dùng. Nếu đề yêu cầu nhiều phiên bản, mỗi phiên bản một dòng.','Câu hỏi mở có thể viết “Lần gần nhất đặt hàng, điều gì khiến anh chị phải cân nhắc lâu nhất?”'],
 [/bảng|cột|từng dòng|tạo .*hàng|ma trận/,'Gõ tên các cột ở dòng đầu rồi xuống dòng cho từng trường hợp. Dùng dấu | để ngăn cột.','Kênh | Lượt hỏi | Đơn hàng. Dòng kế tiếp ghi Cửa hàng | 20 | 5.'],
 [/kiểm chứng|kiểm tra|thử nghiệm|chạy thử|thử lại/,'Nêu điều muốn kiểm tra, cách kiểm và dấu hiệu để kết luận. Ghi “chưa thử” nếu bạn mới lập kế hoạch.','Thử đặt đơn trên điện thoại. Đạt khi nhận được đúng một mã xác nhận.'],
 [/liệt kê|danh sách|phân nhóm|phân loại/,'Mỗi dòng ghi một ý riêng kèm lý do hoặc dấu hiệu nhận biết. Kiểm tra số ý mà đề yêu cầu.','Nhóm cần gấp — hỏi ngày nhận trước khi hỏi giá.'],
 [/đề xuất|quyết định|người phụ trách|giao người/,'Chọn hành động cụ thể, nêu lý do, người chịu trách nhiệm và mốc kiểm tra.','Nhân viên trực ca ghi lý do khách chưa mua. Trưởng nhóm tổng hợp vào thứ Sáu.']
 ]
 const found=rules.find(([r])=>r.test(s))
 if(found)return hint(found[1],found[2])
 return [
 hint('Tách phần đã biết từ đề bài và phần bạn phải giả định. Ghi nguồn nếu dùng số liệu riêng.','Đã biết có 20 lượt hỏi. Chưa biết có bao nhiêu người hỏi lặp.'),
 hint('Làm từng yêu cầu ở trên theo thứ tự, mỗi ý một dòng. Giải thích ngắn cách bạn đi từ dữ kiện đến kết quả.','Tôi tách khách mới và khách cũ vì hai nhóm cần thông tin khác nhau.'),
 hint('Ghi kết quả cụ thể của bước này và cách người khác có thể kiểm lại. Nêu rõ giới hạn nếu còn thiếu dữ liệu.','Tôi chọn phương án B cho tuần thử. Tôi sẽ đối chiếu số đơn với sổ bán hàng.')
 ][i]
}
const scoreHelp=['Bạn đã nêu đúng mục tiêu và điều còn chưa biết chưa?','Người khác có thể làm lại theo các bước bạn viết không?','Người nhận đã biết việc cần làm với nguồn lực hiện có chưa?','Bạn đã ghi nguồn, đơn vị và tách giả định khỏi dữ kiện chưa?','Bạn giải thích được lý do chọn và khi nào cần đổi phương án chưa?']
