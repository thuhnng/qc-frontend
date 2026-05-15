import React, { useState } from 'react';
import axios from 'axios';
import * as XLSX from 'xlsx';
import { useNavigate } from 'react-router-dom';

function AdminUsers() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setLoading(true);

    const reader = new FileReader();

    reader.onload = async (event) => {
      try {
        const data = new Uint8Array(event.target.result);
        const workbook = XLSX.read(data, { type: 'array' });

        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];

        // Bỏ qua 3 dòng đầu: title, note, blank row
        const jsonData = XLSX.utils.sheet_to_json(worksheet, {
          range: 3,
          defval: ''
        });

        if (!jsonData.length) {
          alert('❌ File Excel không có dữ liệu hợp lệ!');
          setLoading(false);
          return;
        }

        console.log('Dữ liệu đọc được:', jsonData);

        const response = await axios.post(
          'http://localhost:5000/api/users/import',
          jsonData
        );

        alert('✅ ' + response.data.message);
      } catch (error) {
        console.error(error);

        if (error.response?.data?.message) {
          alert('❌ ' + error.response.data.message);
        } else if (error.response?.data?.errors) {
          alert('❌ ' + error.response.data.errors.join('\n'));
        } else {
          alert('❌ Có lỗi xảy ra khi đọc file hoặc gửi dữ liệu!');
        }
      } finally {
        setLoading(false);
      }
    };

    reader.readAsArrayBuffer(file);
  };

  return (
    <div style={{ padding: '40px', fontFamily: '"DM Sans", sans-serif', backgroundColor: '#f4f7fe', minHeight: '100vh' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto', backgroundColor: 'white', padding: '30px', borderRadius: '20px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
        <button
          onClick={() => navigate('/dashboard')}
          style={{ marginBottom: '20px', cursor: 'pointer', border: 'none', background: 'none', color: '#4318FF', fontWeight: 'bold' }}
        >
          ← Quay lại Dashboard
        </button>

        <h2 style={{ color: '#1b2559', marginTop: 0 }}>Quản lý Nhân sự (Admin)</h2>
        <p style={{ color: '#a3aed0', marginBottom: '30px' }}>
          Tải lên file Excel để tạo hàng loạt tài khoản.
        </p>

        <div style={{ border: '2px dashed #4318FF', padding: '40px', textAlign: 'center', borderRadius: '15px', backgroundColor: '#f8f9ff' }}>
          <label style={{ cursor: 'pointer', display: 'inline-block' }}>
            <span style={{ backgroundColor: '#4318FF', color: 'white', padding: '12px 25px', borderRadius: '10px', fontWeight: 'bold' }}>
              {loading ? 'Đang xử lý...' : 'Chọn file Excel (.xlsx)'}
            </span>
            <input
              type="file"
              accept=".xlsx, .xls"
              onChange={handleFileUpload}
              style={{ display: 'none' }}
              disabled={loading}
            />
          </label>

          <p style={{ marginTop: '15px', fontSize: '14px', color: '#a3aed0' }}>
            File Excel cần có đúng các cột: <b>username</b>, <b>password</b>, <b>full_name</b>, <b>role</b>, <b>status</b>.
          </p>
        </div>
      </div>
    </div>
  );
}

export default AdminUsers;