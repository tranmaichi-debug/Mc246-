# Mặt bằng 3D Vinhomes Central Park

Mở `index.html` bằng trình duyệt (không cần cài gì). Thêm `#p7`, `#l3`, `#lp`… vào cuối địa chỉ để mở thẳng một tòa.

- `app.js`: mô hình và giao diện. Số tầng, số căn từng tòa nằm trong bảng `T` ở đầu file.
- `data.js`: hình học, sinh tự động, không sửa tay.
- `tools/`: dựng lại dữ liệu. Bố trí căn từng tòa nằm trong bảng `LAY` của `dung_du_lieu.py`.

```
pip install pyarrow shapely numpy
for a in "buildings building" "buildings building_part" "base water" "base land_use" "transportation segment"; do python3 tools/tai_overture.py $a; done
python3 tools/dung_du_lieu.py data.js
```

Nguồn: Overture Maps 2026-12-16, © OpenStreetMap contributors (ODbL); bố trí căn theo sơ đồ trên bestvinhomes.com; three.js (MIT).
Chiều cao tháp ước tính 3,4 m mỗi tầng. Không phải bản vẽ của chủ đầu tư.

## Landmark 81 và Vincom Center

Bảng `L81` trong `app.js` ghi tầng dừng của 36 ống vuông. Tầng 6 đến 45 đọc từ bộ mặt bằng trên canhovinhomescentralpark.com.vn; phần trên tầng 45, giàn đỉnh và chiều cao mỗi tầng ước theo ảnh chụp. Khối đế (`tm`) là trung tâm thương mại, đường bao lấy từ OpenStreetMap.

## Bản trên website Wix

`python3 tools/trang_wix.py <commit đã push>` tạo `wix/mat-bang.html`, đặt lên website thành `/mat-bang.html`. Các file js tải từ jsDelivr theo đúng commit đó, nên repo cần ở chế độ công khai; sửa mô hình thì push, chạy lại lệnh với commit mới rồi tải file html lên.
