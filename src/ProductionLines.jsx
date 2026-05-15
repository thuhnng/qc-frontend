import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

// --- ICONS ---
const Icons = {
  Menu: "☰",
  Dashboard: "📊",
  Products: "📦",
  ProductionLines: "🏭",
  ErrorReports: "📋",
  Search: "🔍",
  Check: "✅",
  File: "📄",
  Robot: "🤖",
  Send: "🚀"
};

// --- COLORS ---
const colors = {
  bgApp: '#F4F7FE',
  bgSidebar: '#FFFFFF',
  bgCard: '#FFFFFF',
  textMain: '#1B2559',
  textSec: '#A3AED0',
  primary: '#4318FF',
  primaryLight: '#F4F7FE',
  success: '#05CD99',
  border: '#E9EDF7',
  danger: '#EE5D50'
};
const logoStyle = (colors) => ({
  margin: 0,
  fontSize: '22px',
  color: colors.textMain,
  fontWeight: 'bold'
});

function ProductionLines() {
  const navigate = useNavigate();

  const role = localStorage.getItem('userRole');

  const [lines, setLines] = useState([]);
  const [loading, setLoading] = useState(false);

  const [newLine, setNewLine] = useState({
    line_code: '',
    line_name: '',
    factory_area: '',
    supervisor_name: '',
    shift_info: '',
    capacity: '',
    target_defect_rate: '',
    status: 'active'
  });

  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({
    line_code: '',
    line_name: '',
    factory_area: '',
    supervisor_name: '',
    shift_info: '',
    capacity: '',
    target_defect_rate: '',
    status: 'active'
  });

  const fetchLines = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/production-lines');
      const data = await res.json();
      setLines(data);
    } catch (error) {
      console.error(error);
      alert('Không tải được dữ liệu dây chuyền');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLines();
  }, []);

  const stats = useMemo(() => {
    const total = lines.length;
    const active = lines.filter((l) => (l.status || '').toLowerCase() === 'active').length;
    const inactive = lines.filter((l) => (l.status || '').toLowerCase() === 'inactive').length;

    return { total, active, inactive };
  }, [lines]);

  const handleAdd = async () => {
    if (!newLine.line_code || !newLine.line_name) {
      alert('Vui lòng nhập mã và tên dây chuyền!');
      return;
    }

    try {
      await fetch('http://localhost:5000/api/production-lines', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newLine,
          capacity: newLine.capacity ? Number(newLine.capacity) : null,
          target_defect_rate: newLine.target_defect_rate ? Number(newLine.target_defect_rate) : null,
          status: newLine.status || 'active'
        })
      });

      setNewLine({
        line_code: '',
        line_name: '',
        factory_area: '',
        supervisor_name: '',
        shift_info: '',
        capacity: '',
        target_defect_rate: '',
        status: 'active'
      });

      fetchLines();
    } catch (error) {
      console.error(error);
      alert('Thêm dây chuyền thất bại');
    }
  };

  const handleUpdate = async (id) => {
    try {
      await fetch(`http://localhost:5000/api/production-lines/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...editData,
          capacity: editData.capacity ? Number(editData.capacity) : null,
          target_defect_rate: editData.target_defect_rate ? Number(editData.target_defect_rate) : null,
          status: editData.status || 'active'
        })
      });

      setEditingId(null);
      fetchLines();
    } catch (error) {
      console.error(error);
      alert('Cập nhật dây chuyền thất bại');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa dây chuyền này?')) return;

    try {
      const res = await fetch(`http://localhost:5000/api/production-lines/${id}`, {
        method: 'DELETE'
      });
      const data = await res.json();

      if (data.error) {
        alert(data.error);
        return;
      }

      fetchLines();
    } catch (error) {
      console.error(error);
      alert('Xóa dây chuyền thất bại');
    }
  };

  const handleLogout = () => {
    if (window.confirm('Bạn muốn đăng xuất?')) {
      localStorage.clear();
      navigate('/');
    }
  };

  return (
    <div style={{ backgroundColor: colors.bgApp, minHeight: '100vh', fontFamily: '"DM Sans", sans-serif' }}>

      {/* MAIN CONTENT */}
      <div style={{ padding: '30px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <h2 style={{ color: colors.textMain, fontSize: '24px', marginBottom: '8px' }}>
              Production Lines Management
            </h2>
            <p style={{ color: colors.textSec, margin: 0 }}>
              Role: <b>{role || 'guest'}</b>
            </p>
          </div>
        </div>

        {/* SUMMARY CARDS */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '16px',
            marginBottom: '20px'
          }}
        >
          <MiniCard label="Total lines" value={stats.total} />
          <MiniCard label="Displaying" value={stats.active} />
          <MiniCard label="Stop working" value={stats.inactive} />
        </div>

        {/* FORM */}
        <div
          style={{
            backgroundColor: '#fff',
            padding: '20px',
            borderRadius: '15px',
            boxShadow: '0 4px 10px rgba(0,0,0,0.03)',
            marginBottom: '20px'
          }}
        >
          <h3 style={{ color: colors.textMain, marginTop: 0, marginBottom: '16px' }}>
            Add new line
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
            <input
              placeholder="Line code (VD: LN-A1)"
              value={newLine.line_code}
              onChange={(e) => setNewLine({ ...newLine, line_code: e.target.value })}
              style={inputStyle(colors)}
            />
            <input
              placeholder="Line name"
              value={newLine.line_name}
              onChange={(e) => setNewLine({ ...newLine, line_name: e.target.value })}
              style={inputStyle(colors)}
            />
            <input
              placeholder="Factory area"
              value={newLine.factory_area}
              onChange={(e) => setNewLine({ ...newLine, factory_area: e.target.value })}
              style={inputStyle(colors)}
            />
            <input
              placeholder="Supervisor name"
              value={newLine.supervisor_name}
              onChange={(e) => setNewLine({ ...newLine, supervisor_name: e.target.value })}
              style={inputStyle(colors)}
            />
            <input
              placeholder="Shift information"
              value={newLine.shift_info}
              onChange={(e) => setNewLine({ ...newLine, shift_info: e.target.value })}
              style={inputStyle(colors)}
            />
            <input
              type="number"
              placeholder="Capacity"
              value={newLine.capacity}
              onChange={(e) => setNewLine({ ...newLine, capacity: e.target.value })}
              style={inputStyle(colors)}
            />
            <input
              type="number"
              step="0.01"
              placeholder="Target defect rate"
              value={newLine.target_defect_rate}
              onChange={(e) => setNewLine({ ...newLine, target_defect_rate: e.target.value })}
              style={inputStyle(colors)}
            />
            <select
              value={newLine.status}
              onChange={(e) => setNewLine({ ...newLine, status: e.target.value })}
              style={inputStyle(colors)}
            >
              <option value="active">active</option>
              <option value="inactive">inactive</option>
            </select>
          </div>

          <button
            onClick={handleAdd}
            style={{
              marginTop: '14px',
              padding: '12px 22px',
              backgroundColor: colors.primary,
              color: '#fff',
              border: 'none',
              borderRadius: '10px',
              cursor: 'pointer',
              fontWeight: 'bold'
            }}
          >
            + Add Line
          </button>
        </div>

        {/* TABLE */}
        <div style={{ backgroundColor: '#fff', padding: '20px', borderRadius: '15px', boxShadow: '0 4px 10px rgba(0,0,0,0.03)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: `2px solid ${colors.border}`, textAlign: 'left', color: colors.textSec }}>
                <th style={{ padding: '15px' }}>LINE CODE</th>
                <th>LINE NAME</th>
                <th>FACTORY AREA</th>
                <th>SUPERVISOR</th>
                <th>SHIFT INFO</th>
                <th>CAPACITY</th>
                <th>TARGET DEFECT RATE</th>
                <th>STATUS</th>
                <th style={{ textAlign: 'right', paddingRight: '15px' }}>OPERATION</th>
              </tr>
            </thead>

            <tbody>
              {lines.map((l) => (
                <tr key={l.id} style={{ borderBottom: `1px solid ${colors.border}` }}>
                  <td style={{ padding: '15px', fontWeight: 'bold', color: colors.textMain }}>
                    {editingId === l.id ? (
                      <input
                        value={editData.line_code}
                        onChange={(e) => setEditData({ ...editData, line_code: e.target.value })}
                        style={smallInput}
                      />
                    ) : (
                      l.line_code
                    )}
                  </td>

                  <td>
                    {editingId === l.id ? (
                      <input
                        value={editData.line_name}
                        onChange={(e) => setEditData({ ...editData, line_name: e.target.value })}
                        style={smallInput}
                      />
                    ) : (
                      <span style={{ color: colors.textMain, fontWeight: '500' }}>{l.line_name}</span>
                    )}
                  </td>

                  <td>
                    {editingId === l.id ? (
                      <input
                        value={editData.factory_area}
                        onChange={(e) => setEditData({ ...editData, factory_area: e.target.value })}
                        style={smallInput}
                      />
                    ) : (
                      <span style={{ color: colors.textSec }}>{l.factory_area || 'N/A'}</span>
                    )}
                  </td>

                  <td>
                    {editingId === l.id ? (
                      <input
                        value={editData.supervisor_name}
                        onChange={(e) => setEditData({ ...editData, supervisor_name: e.target.value })}
                        style={smallInput}
                      />
                    ) : (
                      <span style={{ color: colors.textSec }}>{l.supervisor_name || 'N/A'}</span>
                    )}
                  </td>

                  <td>
                    {editingId === l.id ? (
                      <input
                        value={editData.shift_info}
                        onChange={(e) => setEditData({ ...editData, shift_info: e.target.value })}
                        style={smallInput}
                      />
                    ) : (
                      <span style={{ color: colors.textSec }}>{l.shift_info || 'N/A'}</span>
                    )}
                  </td>

                  <td>
                    {editingId === l.id ? (
                      <input
                        type="number"
                        value={editData.capacity}
                        onChange={(e) => setEditData({ ...editData, capacity: e.target.value })}
                        style={smallInput}
                      />
                    ) : (
                      <span style={{ color: colors.textSec }}>{l.capacity || 'N/A'}</span>
                    )}
                  </td>

                  <td>
                    {editingId === l.id ? (
                      <input
                        type="number"
                        step="0.01"
                        value={editData.target_defect_rate}
                        onChange={(e) => setEditData({ ...editData, target_defect_rate: e.target.value })}
                        style={smallInput}
                      />
                    ) : (
                      <span style={{ color: colors.textSec }}>
                        {l.target_defect_rate !== null && l.target_defect_rate !== undefined
                          ? `${l.target_defect_rate}%`
                          : 'N/A'}
                      </span>
                    )}
                  </td>

                  <td>
                    {editingId === l.id ? (
                      <select
                        value={editData.status}
                        onChange={(e) => setEditData({ ...editData, status: e.target.value })}
                        style={smallInput}
                      >
                        <option value="active">active</option>
                        <option value="inactive">inactive</option>
                      </select>
                    ) : (
                      <span
                        style={{
                          fontWeight: 'bold',
                          color: (l.status || '').toLowerCase() === 'active' ? colors.success : '#EE5D50'
                        }}
                      >
                        {l.status}
                      </span>
                    )}
                  </td>

                  <td style={{ textAlign: 'right', paddingRight: '15px' }}>
                    {editingId === l.id ? (
                      <button
                        onClick={() => handleUpdate(l.id)}
                        style={{
                          padding: '8px 15px',
                          backgroundColor: colors.success,
                          color: '#fff',
                          border: 'none',
                          borderRadius: '5px',
                          cursor: 'pointer',
                          marginRight: '10px'
                        }}
                      >
                        Lưu
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          setEditingId(l.id);
                          setEditData({
                            line_code: l.line_code || '',
                            line_name: l.line_name || '',
                            factory_area: l.factory_area || '',
                            supervisor_name: l.supervisor_name || '',
                            shift_info: l.shift_info || '',
                            capacity: l.capacity ?? '',
                            target_defect_rate: l.target_defect_rate ?? '',
                            status: l.status || 'active'
                          });
                        }}
                        style={{
                          padding: '8px 15px',
                          backgroundColor: colors.primaryLight,
                          color: colors.primary,
                          border: 'none',
                          borderRadius: '5px',
                          cursor: 'pointer',
                          marginRight: '10px',
                          fontWeight: 'bold'
                        }}
                      >
                        Sửa
                      </button>
                    )}

                    <button
                      onClick={() => handleDelete(l.id)}
                      style={{
                        padding: '8px 15px',
                        backgroundColor: '#EE5D50',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '5px',
                        cursor: 'pointer'
                      }}
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))}

              {!loading && lines.length === 0 && (
                <tr>
                  <td colSpan="9" style={{ textAlign: 'center', padding: '20px', color: colors.textSec }}>
                    Không có dữ liệu dây chuyền
                  </td>
                </tr>
              )}

              {loading && (
                <tr>
                  <td colSpan="9" style={{ textAlign: 'center', padding: '20px', color: colors.textSec }}>
                    Đang tải dữ liệu...
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function MiniCard({ label, value }) {
  return (
    <div
      style={{
        backgroundColor: '#fff',
        borderRadius: '15px',
        padding: '18px',
        boxShadow: '0 4px 10px rgba(0,0,0,0.03)'
      }}
    >
      <div style={{ color: '#A3AED0', fontSize: '13px', marginBottom: '6px' }}>{label}</div>
      <div style={{ color: '#1B2559', fontSize: '22px', fontWeight: '700' }}>{value}</div>
    </div>
  );
}

const inputStyle = (colors) => ({
  width: '100%',
  padding: '12px',
  borderRadius: '10px',
  border: `1px solid ${colors.border}`,
  outline: 'none',
  boxSizing: 'border-box'
});

const smallInput = {
  padding: '8px',
  width: '90%',
  borderRadius: '5px',
  border: '1px solid #ccc',
  outline: 'none'
};

export default ProductionLines;