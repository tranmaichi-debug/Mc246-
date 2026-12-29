# Mặt bằng 3D Vinhomes Central Park

Mở `index.html` bằng trình duyệt (không cần cài gì). Thêm `#p7`, `#l3`, `#lp`… vào cuối địa chỉ để mở thẳng một tòa.

- `app.js`: mô hình và giao diện. Số tầng, số căn, ghi chú từng tòa nằm trong bảng `T` ở đầu file.
- `data.js`: hình học, sinh tự động, không sửa tay.
- `tools/`: dựng lại dữ liệu. Bố trí căn từng tòa nằm trong bảng `LAY` của `dung_du_lieu.py`.

```
pip install pyarrow shapely numpy
for a in "buildings building" "buildings building_part" "base water" "base land_use" "transportation segment"; do python3 tools/tai_overture.py $a; done
python3 tools/dung_du_lieu.py data.js
```

Nguồn: Overture Maps 2026-12-16, © OpenStreetMap contributors (ODbL); bố trí căn theo sơ đồ trên bestvinhomes.com; three.js (MIT).
Chiều cao tháp ước tính 3,4 m mỗi tầng. Không phải bản vẽ của chủ đầu tư.
