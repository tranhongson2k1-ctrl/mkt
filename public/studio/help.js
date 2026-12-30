function aiHint(n,k){
 const l=all[n-1],group=modules[l.i].name
 const building=n>36 && (n-1)%4===1, media=building && /ảnh|video|phụ đề|Minh họa/i.test(group),code=building && /coding|codex|claude code|javascript|phiên bản mã|sql/i.test(group)
 const first=n===1
 const hints={
 prompt:['Đây là phần bạn gửi cho công cụ AI. Đọc mẫu, thay phần trong ngoặc vuông bằng dữ liệu được phép dùng và giữ yêu cầu về định dạng. Bấm “Sao chép câu lệnh”, dán vào công cụ rồi chạy thử.',first?'Bạn có thể thêm “Nếu chưa rõ người phụ trách, ghi chưa chốt”.':'Thêm yêu cầu “Nếu thiếu thông tin, hãy hỏi lại trước khi làm”.'],
 raw:[media?'Ghi tên tệp đầu tiên và mô tả ngắn những gì bạn thấy hoặc nghe. Ô này chỉ nhận văn bản, hãy giữ tệp gốc để so sánh.':code?'Dán đoạn mã hoặc đề xuất đầu tiên liên quan đến nhiệm vụ. Ghi riêng kết quả chạy thử hoặc ghi “chưa chạy”.':'Dán nguyên văn kết quả đầu tiên của AI, kể cả chỗ bạn nghi sai. Nếu tự mô phỏng, viết kết quả bạn dự đoán và đánh dấu ô phía trên.',first?'Nếu AI ghi “Mai kiểm kho thứ Hai”, giữ nguyên dòng đó ở đây để kiểm tra ở ô 2.':media?'Bản 01 · Khung hình đầu đủ chi tiết, mép vật thể bên phải bị cắt.':code?'AI đề xuất sửa hàm tính tổng. Khi thử với 2 và 3, kết quả hiển thị là 23.':'Nếu AI trả về bảng, hãy chép cả tiêu đề cột và các dòng dữ liệu.'],
 check:['Giữ bản đầu. Đổi đúng một chi tiết rồi chạy lại. Ghi điều đã đổi, nguồn dùng để kiểm, sự khác nhau giữa hai lần và lỗi tìm thấy. Nếu không thấy lỗi, ghi rõ bạn đã kiểm gì.',first?'Tôi bỏ tên Mai rồi chạy lại. Tôi kiểm cột người phụ trách theo ghi chú cuộc họp để xem AI có tự điền tên không.':media?'Tôi đổi tỷ lệ khung, giữ nguyên chủ thể. So với ảnh gốc, bản hai đã đủ viền nhưng sai màu.':code?'Tôi đổi đầu vào từ số 2 thành chuỗi “2”. Kết quả mong đợi là 5, kết quả thực tế là 23.':'Tôi đổi thời hạn trong dữ liệu nguồn. Bản hai cập nhật đúng ngày nhưng vẫn giữ giờ cũ.'],
 final:[(media?'Ghi tên tệp đã chọn, phần đã chỉnh và kết quả kiểm tra. ':code?'Dán phiên bản đã sửa và kết quả kiểm thử. ':'Viết lại sản phẩm hoàn chỉnh để người nhận có thể dùng ngay. ' )+'Quay về yêu cầu gốc cho “'+l.r[7]+'”. Nêu rõ phần chưa kiểm chứng.',first?'Một dòng trong bảng cuối có thể là “Gửi bảng tồn kho | Mai | Trước 16h thứ Sáu | Đã phân công”. Hãy hoàn thiện cả việc còn lại.':media?'Bản 02 · Đã căn lại khung, đã đối chiếu màu với mẫu. Cần duyệt trước khi dùng.':code?'Sau đoạn mã, ghi “Đã thử 2 + 3 = 5. Chưa thử đầu vào rỗng”.':'Nếu đề yêu cầu bảng, hãy nộp cả bảng đã sửa thay vì chỉ ghi “đã sửa xong”.']
 }
 if(n>36 && !media && !code){
  const phase=(n-1)%4
  hints.raw[1]=['Nếu AI chia yêu cầu thành các nhóm, giữ cả nhóm “chưa rõ” để đối chiếu với đề.','Nếu có hai phiên bản, lưu cả hai và đánh dấu yếu tố khác nhau.','Chép nguyên ba trường hợp kiểm thử do AI đề xuất. Tách dự đoán khỏi kết quả đã chạy.','Giữ nguyên hướng dẫn đầu tiên, kể cả khi thiếu bước kiểm tra.'][phase]
  hints.check[1]=['Tôi bỏ một dữ kiện đầu vào rồi kiểm tra xem AI hỏi lại hay tự đặt ra giá trị.','Tôi thay một điều kiện trong yêu cầu và kiểm tra phần nào của bản mẫu bị thay đổi theo.','Tôi thử một đầu vào bị thiếu rồi so kết quả thực tế với dự đoán.','Tôi thử làm theo hướng dẫn mà không đọc đề bài. Tôi phải hỏi lại ở bước…'][phase]
  hints.final[1]=['Viết rõ các mục đã xác nhận và phần cần hỏi lại.','Ghi bản được chọn kèm lý do và giới hạn sử dụng.','Ghi từng trường hợp, kết quả mong đợi, kết quả thực tế và điểm cần sửa.','Ghi cách dùng, người duyệt và điều kiện phải dừng.'][phase]
 }
 const [how,ex]=hints[k]
 return '<small class="fieldhelp">'+esc(how)+'<em><b>Ví dụ</b> · '+esc(ex)+'</em></small>'
}
