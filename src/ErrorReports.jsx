import React, { useEffect, useState } from 'react';
import axios from 'axios';

function ErrorReports() {
  const [reports, setReports] = useState([]);
  const [products, setProducts] = useState([]);
  const [lines, setLines] = useState([]);
  const [categories, setCategories] = useState([]);

  const [formData, setFormData] = useState({
    product_id: '',
    serial_number: '',
    production_line_id: '',
    error_category_id: '',
    severity: 'medium',
    defect_quantity: 1,
    description: ''
  });

  const role = localStorage.getItem('userRole');
  const userId = Number(localStorage.getItem('userId'));
  const fullName = localStorage.getItem('fullName');

  useEffect(() => {
    fetchReports();

    axios.get('http://localhost:5000/api/products')
      .then(res => setProducts(res.data))
      .catch(err => console.error(err));

    axios.get('http://localhost:5000/api/production-lines')
      .then(res => setLines(res.data))
      .catch(err => console.error(err));

    axios.get('http://localhost:5000/api/error-categories')
      .then(res => setCategories(res.data))
      .catch(err => console.error(err));
  }, []);

  const fetchReports = () => {
    axios.get('http://localhost:5000/api/error-reports')
      .then(res => setReports(res.data))
      .catch(err => console.error(err));
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await axios.post('http://localhost:5000/api/error-reports', {
        product_id: Number(formData.product_id),
        serial_number: formData.serial_number,
        production_line_id: Number(formData.production_line_id),
        error_category_id: Number(formData.error_category_id),
        reported_by: userId,
        severity: formData.severity,
        defect_quantity: Number(formData.defect_quantity),
        description: formData.description
      });

      alert('✅ Tạo báo cáo lỗi thành công');

      setFormData({
        product_id: '',
        serial_number: '',
        production_line_id: '',
        error_category_id: '',
        severity: 'medium',
        defect_quantity: 1,
        description: ''
      });

      fetchReports();
    } catch (error) {
      console.error(error);
      alert('❌ Lỗi tạo báo cáo');
    }
  };

  const updateStatus = async (id, status) => {
    try {
      const payload = { status };

      if (status === 'confirmed') {
        payload.verified_by = userId;
      }

      if (status === 'resolved') {
        payload.resolved_by = userId;
      }

      await axios.put(`http://localhost:5000/api/error-reports/${id}/status`, payload);
      fetchReports();
    } catch (error) {
      console.error(error);
      alert('❌ Cập nhật status thất bại');
    }
  };

  const getStatusColor = (status) => {
    switch ((status || '').toLowerCase()) {
      case 'new':
        return '#FFB547';
      case 'confirmed':
        return '#4318FF';
      case 'processing':
        return '#05CD99';
      case 'resolved':
        return '#01B574';
      case 'rejected':
        return '#EE5D50';
      case 'reopened':
        return '#FF6A00';
      default:
        return '#A3AED0';
    }
  };

  const formatStatusLabel = (status) => {
    if (!status) return 'N/A';
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  return (
    <div
      style={{
        padding: '30px',
        background: '#F4F7FE',
        minHeight: '100vh',
        fontFamily: '"DM Sans", sans-serif'
      }}
    >
      <div style={{ marginBottom: '30px' }}>
        <h1 style={{ color: '#1B2559', marginBottom: '8px' }}>
          Error Reports
        </h1>
      </div>

      {/* QC tạo báo cáo lỗi */}
      {role === 'qc' && (
        <div
          style={{
            background: '#fff',
            borderRadius: '20px',
            padding: '25px',
            marginBottom: '25px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.03)'
          }}
        >
          <h2 style={{ marginBottom: '20px', color: '#1B2559' }}>
            Tạo báo cáo lỗi
          </h2>

          <form onSubmit={handleSubmit}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '20px'
              }}
            >
              <div>
                <label style={labelStyle}>Serial Number</label>
                <input
                  type="text"
                  name="serial_number"
                  value={formData.serial_number}
                  onChange={handleChange}
                  required
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={labelStyle}>Product</label>
                <select
                  name="product_id"
                  value={formData.product_id}
                  onChange={handleChange}
                  required
                  style={inputStyle}
                >
                  <option value="">Select Product</option>
                  {products.map(product => (
                    <option key={product.id} value={product.id}>
                      {product.model || product.product_name || `Product #${product.id}`}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={labelStyle}>Production Line</label>
                <select
                  name="production_line_id"
                  value={formData.production_line_id}
                  onChange={handleChange}
                  required
                  style={inputStyle}
                >
                  <option value="">Select Line</option>
                  {lines.map(line => (
                    <option key={line.id} value={line.id}>
                      {line.line_name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={labelStyle}>Error Category</label>
                <select
                  name="error_category_id"
                  value={formData.error_category_id}
                  onChange={handleChange}
                  required
                  style={inputStyle}
                >
                  <option value="">Select Error</option>
                  {categories.map(category => (
                    <option key={category.id} value={category.id}>
                      {category.error_name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={labelStyle}>Severity</label>
                <select
                  name="severity"
                  value={formData.severity}
                  onChange={handleChange}
                  style={inputStyle}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>

              <div>
                <label style={labelStyle}>Defect Quantity</label>
                <input
                  type="number"
                  name="defect_quantity"
                  min="1"
                  value={formData.defect_quantity}
                  onChange={handleChange}
                  style={inputStyle}
                />
              </div>
            </div>

            <div style={{ marginTop: '20px' }}>
              <label style={labelStyle}>Description</label>
              <textarea
                name="description"
                rows="4"
                value={formData.description}
                onChange={handleChange}
                style={{
                  ...inputStyle,
                  resize: 'none'
                }}
              />
            </div>

            <button
              type="submit"
              style={{
                marginTop: '25px',
                background: '#4318FF',
                color: '#fff',
                border: 'none',
                padding: '14px 24px',
                borderRadius: '12px',
                cursor: 'pointer',
                fontWeight: 'bold'
              }}
            >
              Create Report
            </button>
          </form>
        </div>
      )}

      {/* Danh sách báo cáo lỗi */}
      <div
        style={{
          background: '#fff',
          borderRadius: '20px',
          padding: '25px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.03)'
        }}
      >
        <h2 style={{ marginBottom: '20px', color: '#1B2559' }}>
          Error Report List
        </h2>

        <div style={{ overflowX: 'auto' }}>
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse'
            }}
          >
            <thead>
              <tr
                style={{
                  borderBottom: '1px solid #E9EDF7',
                  textAlign: 'left'
                }}
              >
                <th style={thStyle}>Serial</th>
                <th style={thStyle}>Product</th>
                <th style={thStyle}>Error</th>
                <th style={thStyle}>Line</th>
                <th style={thStyle}>Severity</th>
                <th style={thStyle}>Status</th>
                <th style={thStyle}>Reported By</th>
                {role === 'qa' && <th style={thStyle}>Action</th>}
              </tr>
            </thead>

            <tbody>
              {reports.map(report => (
                <tr key={report.id} style={{ borderBottom: '1px solid #F4F7FE' }}>
                  <td style={tdStyle}>{report.serial_number}</td>
                  <td style={tdStyle}>{report.product_model}</td>
                  <td style={tdStyle}>{report.error_name}</td>
                  <td style={tdStyle}>{report.line_name}</td>
                  <td style={tdStyle}>{report.severity}</td>
                  <td style={tdStyle}>
                    <span
                      style={{
                        background: getStatusColor(report.status),
                        color: '#fff',
                        padding: '6px 12px',
                        borderRadius: '10px',
                        fontSize: '12px',
                        fontWeight: 'bold'
                      }}
                    >
                      {formatStatusLabel(report.status)}
                    </span>
                  </td>
                  <td style={tdStyle}>
                    {report.reported_by_name || report.reported_by}
                  </td>

                  {role === 'qa' && (
                    <td style={tdStyle}>
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        <button
                          style={actionBtn('#4318FF')}
                          onClick={() => updateStatus(report.id, 'confirmed')}
                          type="button"
                        >
                          Confirm
                        </button>

                        <button
                          style={actionBtn('#05CD99')}
                          onClick={() => updateStatus(report.id, 'processing')}
                          type="button"
                        >
                          Process
                        </button>

                        <button
                          style={actionBtn('#01B574')}
                          onClick={() => updateStatus(report.id, 'resolved')}
                          type="button"
                        >
                          Resolve
                        </button>

                        <button
                          style={actionBtn('#EE5D50')}
                          onClick={() => updateStatus(report.id, 'rejected')}
                          type="button"
                        >
                          Reject
                        </button>

                        <button
                          style={actionBtn('#FF6A00')}
                          onClick={() => updateStatus(report.id, 'reopened')}
                          type="button"
                        >
                          Reopen
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const labelStyle = {
  display: 'block',
  marginBottom: '8px',
  color: '#1B2559',
  fontWeight: '600'
};

const inputStyle = {
  width: '100%',
  padding: '12px',
  borderRadius: '12px',
  border: '1px solid #E9EDF7',
  outline: 'none',
  boxSizing: 'border-box'
};

const thStyle = {
  paddingBottom: '15px',
  color: '#A3AED0',
  fontSize: '14px'
};

const tdStyle = {
  padding: '16px 0',
  color: '#1B2559',
  fontSize: '14px'
};

const actionBtn = (bg) => ({
  background: bg,
  color: '#fff',
  border: 'none',
  padding: '8px 12px',
  borderRadius: '8px',
  cursor: 'pointer',
  fontSize: '12px',
  fontWeight: 'bold'
});

export default ErrorReports;