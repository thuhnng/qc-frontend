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

const getQcStatusStyle = (status, colors) => {
  switch ((status || '').toLowerCase()) {
    case 'passed':
      return { backgroundColor: colors.success, color: '#fff' };
    case 'failed':
      return { backgroundColor: colors.danger, color: '#fff' };
    case 'hold':
      return { backgroundColor: '#FFB547', color: '#fff' };
    case 'pending':
    default:
      return { backgroundColor: colors.primaryLight, color: colors.primary };
  }
};

function Products() {
  const navigate = useNavigate();

  const role = localStorage.getItem('userRole');
  const fullName = localStorage.getItem('fullName');

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  const [searchSerial, setSearchSerial] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/products');
      const data = await res.json();
      setProducts(data);
    } catch (err) {
      console.error(err);
      setError('Không tải được danh sách sản phẩm');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    const keyword = searchSerial.trim().toLowerCase();
    if (!keyword) return products;

    return products.filter((p) =>
      [
        p.serial_number,
        p.model,
        p.specification,
        p.customer_name,
        p.line_name,
        p.batch_number,
        p.qc_status,
        p.status,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(keyword)
    );
  }, [products, searchSerial]);

  const handleSearchSerial = async () => {
    const serial = searchSerial.trim();

    if (!serial) {
      setError('Vui lòng nhập serial number');
      setMessage('');
      setSelectedProduct(null);
      return;
    }

    setLoading(true);
    setError('');
    setMessage('');

    try {
      const res = await fetch(`http://localhost:5000/api/products/serial/${encodeURIComponent(serial)}`);

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || 'Không tìm thấy serial');
      }

      const data = await res.json();
      setSelectedProduct(data);
      setMessage(`Đã tìm thấy sản phẩm theo serial: ${serial}`);
    } catch (err) {
      setSelectedProduct(null);
      setError(err.message || 'Không tìm thấy serial');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    if (window.confirm('Bạn muốn đăng xuất?')) {
      localStorage.clear();
      navigate('/');
    }
  };

  return (
    <div style={{ display: 'flex', backgroundColor: colors.bgApp, minHeight: '100vh', fontFamily: '"DM Sans", sans-serif' }}>

      {/* MAIN CONTENT */}
      <div style={{ flex: 1, padding: '30px' }}>
        {/* HEADER */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px'
          }}
        >
          <div>
            <h2 style={{ color: colors.textMain, fontSize: '24px', marginBottom: '8px' }}>
              Product Management / Product Search
            </h2>
            <p style={{ color: colors.textSec, margin: 0 }}>
              Role: <b>{role || 'guest'}</b> {fullName ? `- ${fullName}` : ''}
            </p>
          </div>
        </div>

        {/* SEARCH CARD */}
        <div
          style={{
            backgroundColor: '#fff',
            padding: '22px',
            borderRadius: '18px',
            boxShadow: '0 4px 10px rgba(0,0,0,0.03)',
            marginBottom: '20px'
          }}
        >
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
            <input
              placeholder="Input Serial Number (VD: SN-26-0001)"
              value={searchSerial}
              onChange={(e) => setSearchSerial(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSearchSerial();
              }}
              style={{
                padding: '12px 14px',
                flex: 1,
                minWidth: '240px',
                borderRadius: '12px',
                border: `1px solid ${colors.border}`,
                outline: 'none'
              }}
            />

            <button
              onClick={handleSearchSerial}
              style={{
                padding: '12px 20px',
                backgroundColor: colors.primary,
                color: '#fff',
                border: 'none',
                borderRadius: '12px',
                cursor: 'pointer',
                fontWeight: 'bold'
              }}
            >
              Search
            </button>

            <button
              onClick={() => {
                setSearchSerial('');
                setSelectedProduct(null);
                setMessage('');
                setError('');
                fetchProducts();
              }}
              style={{
                padding: '12px 18px',
                backgroundColor: colors.primaryLight,
                color: colors.primary,
                border: 'none',
                borderRadius: '12px',
                cursor: 'pointer',
                fontWeight: 'bold'
              }}
            >
              Delete
            </button>
          </div>

          <div style={{ display: 'flex', gap: '12px', marginTop: '18px', flexWrap: 'wrap' }}>
            <MiniChip label="Total product" value={products.length} />
            <MiniChip label="Displaying" value={filteredProducts.length} />
            <MiniChip label="UI state" value={loading ? 'Loading' : 'Ready'} />
          </div>
        </div>

        {/* MESSAGE */}
        {message && (
          <div
            style={{
              marginBottom: '15px',
              padding: '12px 16px',
              backgroundColor: '#E9FFF7',
              border: '1px solid #B7F0DF',
              borderRadius: '12px',
              color: colors.success,
              fontWeight: '500'
            }}
          >
            {message}
          </div>
        )}

        {error && (
          <div
            style={{
              marginBottom: '15px',
              padding: '12px 16px',
              backgroundColor: '#FFF1F1',
              border: '1px solid #FFC9C9',
              borderRadius: '12px',
              color: colors.danger,
              fontWeight: '500'
            }}
          >
            {error}
          </div>
        )}

        {/* TOP DETAIL CARD */}
        {selectedProduct && (
          <div
            style={{
              backgroundColor: '#fff',
              padding: '24px',
              borderRadius: '18px',
              boxShadow: '0 4px 10px rgba(0,0,0,0.03)',
              marginBottom: '20px'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '20px', flexWrap: 'wrap' }}>
              <div>
                <h3 style={{ color: colors.textMain, marginTop: 0, marginBottom: '8px' }}>
                  {selectedProduct.model || 'N/A'}
                </h3>
                <p style={{ margin: 0, color: colors.textSec }}>
                  Serial: <b style={{ color: colors.textMain }}>{selectedProduct.serial_number}</b>
                </p>
                <p style={{ margin: '6px 0 0', color: colors.textSec }}>
                  Line: <b style={{ color: colors.textMain }}>{selectedProduct.line_name || 'N/A'}</b>
                </p>
              </div>

              <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                <Badge text={selectedProduct.qc_status || 'pending'} styleType={selectedProduct.qc_status} />
                <Badge text={selectedProduct.status || 'active'} styleType="active" />
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '12px',
                marginTop: '18px'
              }}
            >
              <InfoBox label="Batch Number" value={selectedProduct.batch_number || 'N/A'} />
              <InfoBox label="Production Date" value={selectedProduct.production_date || 'N/A'} />
              <InfoBox label="Customer" value={selectedProduct.customer_name || 'N/A'} />
              <InfoBox label="Specification" value={selectedProduct.specification || 'N/A'} />
              <InfoBox label="QC Status" value={selectedProduct.qc_status || 'N/A'} />
              <InfoBox label="Production Line" value={selectedProduct.line_name || 'N/A'} />
            </div>

            <div style={{ marginTop: '18px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button
                onClick={() => navigate('/working/error-reports')}
                style={{
                  padding: '12px 18px',
                  backgroundColor: colors.success,
                  color: '#fff',
                  border: 'none',
                  borderRadius: '12px',
                  cursor: 'pointer',
                  fontWeight: 'bold'
                }}
              >
                Ghi nhận lỗi cho sản phẩm này
              </button>

              <button
                onClick={() => setSelectedProduct(null)}
                style={{
                  padding: '12px 18px',
                  backgroundColor: colors.primaryLight,
                  color: colors.primary,
                  border: 'none',
                  borderRadius: '12px',
                  cursor: 'pointer',
                  fontWeight: 'bold'
                }}
              >
                Ẩn chi tiết
              </button>
            </div>
          </div>
        )}

        {/* PRODUCT GRID */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '16px'
          }}
        >
          {filteredProducts.map((p) => (
            <div
              key={p.id}
              style={{
                backgroundColor: '#fff',
                padding: '18px',
                borderRadius: '18px',
                boxShadow: '0 4px 10px rgba(0,0,0,0.03)',
                border: selectedProduct?.id === p.id ? `1px solid ${colors.primary}` : `1px solid ${colors.border}`
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '10px', marginBottom: '12px' }}>
                <div>
                  <div style={{ fontSize: '12px', color: colors.textSec, marginBottom: '4px' }}>SERIAL</div>
                  <div style={{ color: colors.textMain, fontWeight: 'bold' }}>{p.serial_number}</div>
                </div>

                <Badge text={p.qc_status || 'pending'} styleType={p.qc_status} />
              </div>

              <div style={{ marginBottom: '10px' }}>
                <div style={{ fontSize: '18px', fontWeight: '700', color: colors.textMain }}>
                  {p.model || 'N/A'}
                </div>
                <div style={{ color: colors.textSec, fontSize: '13px', marginTop: '4px' }}>
                  {p.line_name || 'N/A'}
                </div>
              </div>

              <div style={{ display: 'grid', gap: '8px', marginBottom: '14px' }}>
                <CardLine label="Batch" value={p.batch_number || 'N/A'} />
                <CardLine label="Customer" value={p.customer_name || 'N/A'} />
                <CardLine label="Date" value={p.production_date || 'N/A'} />
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={() => setSelectedProduct(p)}
                  style={{
                    flex: 1,
                    padding: '10px 12px',
                    backgroundColor: colors.primaryLight,
                    color: colors.primary,
                    border: 'none',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    fontWeight: 'bold'
                  }}
                >
                  Xem
                </button>

                <button
                  onClick={() => navigate('/working/error-reports')}
                  style={{
                    flex: 1,
                    padding: '10px 12px',
                    backgroundColor: colors.success,
                    color: '#fff',
                    border: 'none',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    fontWeight: 'bold'
                  }}
                >
                  Ghi lỗi
                </button>
              </div>
            </div>
          ))}

          {!loading && filteredProducts.length === 0 && (
            <div
              style={{
                gridColumn: '1 / -1',
                backgroundColor: '#fff',
                padding: '24px',
                borderRadius: '18px',
                boxShadow: '0 4px 10px rgba(0,0,0,0.03)',
                textAlign: 'center',
                color: colors.textSec
              }}
            >
              Không có dữ liệu phù hợp
            </div>
          )}

          {loading && (
            <div
              style={{
                gridColumn: '1 / -1',
                backgroundColor: '#fff',
                padding: '24px',
                borderRadius: '18px',
                boxShadow: '0 4px 10px rgba(0,0,0,0.03)',
                textAlign: 'center',
                color: colors.textSec
              }}
            >
              Đang tải dữ liệu...
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function MiniChip({ label, value }) {
  return (
    <div
      style={{
        backgroundColor: '#fff',
        border: '1px solid #E9EDF7',
        borderRadius: '14px',
        padding: '10px 14px',
        display: 'inline-flex',
        gap: '8px',
        alignItems: 'center'
      }}
    >
      <span style={{ fontSize: '12px', color: '#A3AED0' }}>{label}</span>
      <b style={{ color: '#1B2559' }}>{value}</b>
    </div>
  );
}

function Badge({ text, styleType }) {
  const base = {
    display: 'inline-block',
    padding: '6px 12px',
    borderRadius: '999px',
    fontSize: '12px',
    fontWeight: 'bold',
    textTransform: 'capitalize'
  };

  let style = {};
  switch ((styleType || '').toLowerCase()) {
    case 'passed':
      style = { backgroundColor: '#05CD99', color: '#fff' };
      break;
    case 'failed':
      style = { backgroundColor: '#EE5D50', color: '#fff' };
      break;
    case 'hold':
      style = { backgroundColor: '#FFB547', color: '#fff' };
      break;
    case 'pending':
    default:
      style = { backgroundColor: '#F4F7FE', color: '#4318FF' };
      break;
  }

  return <span style={{ ...base, ...style }}>{text}</span>;
}

function InfoBox({ label, value }) {
  return (
    <div
      style={{
        padding: '12px 14px',
        border: '1px solid #E9EDF7',
        borderRadius: '12px',
        backgroundColor: '#FAFBFF'
      }}
    >
      <div style={{ fontSize: '12px', color: '#A3AED0', marginBottom: '4px' }}>{label}</div>
      <div style={{ fontSize: '14px', color: '#1B2559', fontWeight: '600' }}>{value}</div>
    </div>
  );
}

function CardLine({ label, value }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
      <span style={{ color: '#A3AED0', fontSize: '13px' }}>{label}</span>
      <span style={{ color: '#1B2559', fontSize: '13px', fontWeight: '600', textAlign: 'right' }}>{value}</span>
    </div>
  );
}

export default Products;