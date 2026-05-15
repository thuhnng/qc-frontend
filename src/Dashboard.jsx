import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

// --- ICONS ---
const Icons = {
  Menu: "☰", Dashboard: "📊", Products: "📋", ProductionLines: "🏭", ErrorReports: "📋",
  Search: "🔍", Noti: "🔔", Info: "ℹ️", Moon: "🌙", Graph: "📈",
  Check: "✅", File: "📄", Robot: "🤖", Send: "🚀"
};

// --- MOCK DATA FOR CHARTS ---
const dataTrend = [
  { day: 'Mon', errors: 25 },
  { day: 'Tue', errors: 45 },
  { day: 'Wed', errors: 30 },
  { day: 'Thu', errors: 60 },
  { day: 'Fri', errors: 35 },
  { day: 'Sat', errors: 20 },
  { day: 'Sun', errors: 15 }
];

const COLORS = ['#4318FF', '#6AD2FF', '#EFF4FB', '#1B2559', '#FFB547'];

function Dashboard() {
  const navigate = useNavigate();
  const fullName = localStorage.getItem('fullName');
  const role = localStorage.getItem('userRole');

  const [recentLogs, setRecentLogs] = useState([]);
  const [stats, setStats] = useState({
    total_errors: 0,
    resolved_errors: 0,
    open_errors: 0,
    rejected_errors: 0,
    resolved_rate: '0%',
    top_error: 'N/A',
    top_line: 'N/A'
  });
  const [lineData, setLineData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);

  // Chat states
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [messages, setMessages] = useState([
    { text: "Chào bạn! Tôi là Trợ lý AI Horizon. Tôi có thể giúp gì cho bạn hôm nay?", sender: 'ai' }
  ]);
  const [inputValue, setInputValue] = useState("");
  const chatEndRef = useRef(null);

  // Auto scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Load Dashboard Data
  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [recentRes, statsRes, lineRes, categoryRes] = await Promise.all([
          fetch('http://localhost:5000/api/dashboard/recent-logs'),
          fetch('http://localhost:5000/api/dashboard/stats'),
          fetch('http://localhost:5000/api/dashboard/chart-lines'),
          fetch('http://localhost:5000/api/dashboard/chart-categories')
        ]);

        const recentData = await recentRes.json();
        const statsData = await statsRes.json();
        const lineDataJson = await lineRes.json();
        const categoryDataJson = await categoryRes.json();

        setRecentLogs(recentData);
        setStats(statsData);
        setLineData(lineDataJson);
        setCategoryData(categoryDataJson);
      } catch (error) {
        console.error('Lỗi tải dashboard:', error);
      }
    };

    loadDashboard();
  }, []);

  // Handle Send Message to AI
  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const currentQuestion = inputValue.trim();
    const userMsg = { text: currentQuestion, sender: 'user' };

    setMessages(prev => [...prev, userMsg]);
    setInputValue("");

    // Show loading
    const loadingMsg = { text: "Đang phân tích dữ liệu...", sender: 'ai', isLoading: true };
    setMessages(prev => [...prev, loadingMsg]);

    try {
      const response = await fetch('http://localhost:5000/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: currentQuestion })
      });

      if (!response.ok) throw new Error('Server response not ok');

      const data = await response.json();

      // Remove loading message
      setMessages(prev => prev.filter(msg => !msg.isLoading));

      const aiMsg = {
        text: data.reply || 'Tôi chưa hiểu rõ câu hỏi này. Bạn có thể hỏi chi tiết hơn không?',
        sender: 'ai'
      };

      setMessages(prev => [...prev, aiMsg]);

    } catch (error) {
      console.error('Chat AI error:', error);
      setMessages(prev => prev.filter(msg => !msg.isLoading));
      
      setMessages(prev => [...prev, {
        text: '❌ Không thể kết nối với AI lúc này. Vui lòng thử lại sau.',
        sender: 'ai'
      }]);
    }
  };

  const colors = {
    bgApp: '#F4F7FE', bgSidebar: '#FFFFFF', bgCard: '#FFFFFF',
    textMain: '#1B2559', textSec: '#A3AED0', primary: '#4318FF',
    primaryLight: '#F4F7FE', success: '#05CD99', aiButton: '#4318FF', border: '#E9EDF7'
  };

  return (
    <div style={{ display: 'flex', backgroundColor: colors.bgApp, minHeight: '100vh', fontFamily: '"DM Sans", sans-serif' }}>

      {/* MAIN CONTENT */}
      <div style={{ flex: 1, padding: '30px 40px' }}>
        <div style={headerStyle}>
          <div>
            <h2 style={{ color: colors.textMain, fontSize: '34px', margin: 0, fontWeight: 'bold' }}>Main Dashboard</h2>
          </div>
          <div style={headerRightStyle(colors)}>
            <div style={searchBarStyle(colors)}>
              <span>{Icons.Search}</span>
              <input type="text" placeholder="Search..." style={searchInputStyle} />
            </div>
          </div>
        </div>

        {/* STAT CARDS */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '20px' }}>
          <StatCard icon={Icons.Graph} title="Total Error Reports" value={stats.total_errors} colors={colors} />
          <StatCard icon={Icons.Check} title="Resolved Errors" value={stats.resolved_errors} colors={colors} />
          <StatCard icon={Icons.Graph} title="Error Rate" value={stats.resolved_rate} colors={colors} />
          <StatCard icon={Icons.File} title="Top Error" value={stats.top_error} colors={colors} />
        </div>

        {/* CHARTS */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '20px', marginBottom: '20px' }}>
          <div style={cardStyle(colors)}>
            <h3 style={{ color: colors.textSec, fontSize: '14px' }}>Error Trend (Weekly)</h3>
            <div style={{ height: '220px' }}>
              <ResponsiveContainer>
                <LineChart data={dataTrend}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E9EDF7" />
                  <Line type="monotone" dataKey="errors" stroke={colors.primary} strokeWidth={4} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div style={cardStyle(colors)}>
            <h3 style={{ color: colors.textMain, fontSize: '18px' }}>Errors by Line</h3>
            <div style={{ height: '220px' }}>
              <ResponsiveContainer>
                <BarChart data={lineData}>
                  <XAxis dataKey="name" />
                  <Tooltip />
                  <Bar dataKey="errors" fill={colors.primary} radius={10} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* RECENT LOGS & CATEGORIES */}
        <div style={{ display: 'grid', gridTemplateColumns: '2.5fr 1fr', gap: '20px' }}>
          <div style={cardStyle(colors)}>
            <h3 style={{ color: colors.textMain, fontSize: '18px', marginBottom: '15px' }}>Recent Error Logs</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead style={{ color: colors.textSec, fontSize: '13px', textAlign: 'left' }}>
                <tr style={{ borderBottom: `1px solid ${colors.border}` }}>
                  <th style={{ paddingBottom: '10px' }}>SERIAL</th>
                  <th>PRODUCT</th>
                  <th>ERROR</th>
                  <th>LINE</th>
                  <th>STATUS</th>
                  <th>DATE</th>
                </tr>
              </thead>
              <tbody style={{ fontSize: '14px' }}>
                {recentLogs.map((log) => (
                  <tr key={log.id} style={{ borderBottom: `1px solid ${colors.border}` }}>
                    <td style={{ padding: '15px 0', fontWeight: 'bold' }}>{log.serial_number}</td>
                    <td>{log.product_name}</td>
                    <td>{log.error_name}</td>
                    <td>{log.line_name}</td>
                    <td style={{ fontWeight: 'bold', color: getStatusColor(log.status, colors) }}>
                      {formatStatusLabel(log.status)}
                    </td>
                    <td style={{ color: colors.textSec }}>{log.formatted_date}</td>
                  </tr>
                ))}
                {recentLogs.length === 0 && (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>Đang tải dữ liệu...</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div style={cardStyle(colors)}>
            <h3 style={{ color: colors.textMain, fontSize: '18px' }}>Error Categories</h3>
            <div style={{ height: '220px' }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={categoryData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* ==================== AI CHATBOT ==================== */}
      {isChatOpen && (
        <div style={chatWindowStyle(colors)}>
          <div style={chatHeaderStyle(colors)}>
            <span>Trợ lý AI Horizon</span>
            <button onClick={() => setIsChatOpen(false)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '20px' }}>✕</button>
          </div>

          <div style={chatBodyStyle}>
            {messages.map((msg, i) => (
              <div key={i} style={{ textAlign: msg.sender === 'user' ? 'right' : 'left', marginBottom: '12px' }}>
                <div style={messageBubbleStyle(msg.sender, colors)}>
                  {msg.isLoading ? "Đang nghĩ..." : msg.text}
                </div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          <div style={chatInputAreaStyle(colors)}>
            <input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Hỏi AI về dữ liệu..."
              style={chatInputStyle}
            />
            <button onClick={handleSendMessage} style={sendButtonStyle(colors)}>
              {Icons.Send}
            </button>
          </div>
        </div>
      )}

      {/* AI Floating Button */}
      <div style={aiButtonStyle(colors)} onClick={() => setIsChatOpen(!isChatOpen)}>
        {Icons.Robot}
      </div>
    </div>
  );
}

// ==================== STYLES ====================
const headerStyle = { display: 'flex', justifyContent: 'space-between', marginBottom: '30px', alignItems: 'center' };
const headerRightStyle = () => ({ backgroundColor: '#FFFFFF', padding: '10px 20px', borderRadius: '30px', display: 'flex', alignItems: 'center', gap: '20px' });
const searchBarStyle = () => ({ backgroundColor: '#F4F7FE', padding: '8px 15px', borderRadius: '20px', display: 'flex', alignItems: 'center', gap: '10px' });
const searchInputStyle = { border: 'none', background: 'none', outline: 'none', fontSize: '14px', width: '250px' };

const cardStyle = () => ({ backgroundColor: '#FFFFFF', padding: '25px', borderRadius: '20px', boxShadow: '0px 4px 12px rgba(0,0,0,0.03)' });

const aiButtonStyle = () => ({
  position: 'fixed', bottom: '30px', right: '30px', width: '60px', height: '60px',
  backgroundColor: '#4318FF', color: '#fff', borderRadius: '50%', display: 'flex',
  alignItems: 'center', justifyContent: 'center', fontSize: '30px', cursor: 'pointer',
  boxShadow: '0 10px 20px rgba(67,24,255,0.3)', zIndex: 1001
});

const chatWindowStyle = () => ({
  position: 'fixed', bottom: '100px', right: '30px', width: '360px', height: '480px',
  backgroundColor: '#fff', borderRadius: '20px', boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
  display: 'flex', flexDirection: 'column', zIndex: 1000, overflow: 'hidden'
});

const chatHeaderStyle = () => ({
  padding: '15px 20px', backgroundColor: '#4318FF', color: '#fff',
  fontWeight: 'bold', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
});

const chatBodyStyle = { flex: 1, padding: '15px', overflowY: 'auto', backgroundColor: '#F9FAFB' };

const messageBubbleStyle = (sender) => ({
  display: 'inline-block',
  padding: '10px 15px',
  borderRadius: '15px',
  fontSize: '14px',
  maxWidth: '80%',
  backgroundColor: sender === 'user' ? '#4318FF' : '#E9EDF7',
  color: sender === 'user' ? '#fff' : '#1B2559'
});

const chatInputAreaStyle = () => ({
  padding: '15px', borderTop: '1px solid #E9EDF7', display: 'flex', gap: '10px'
});

const chatInputStyle = {
  flex: 1, border: 'none', backgroundColor: '#F4F7FE', padding: '10px 15px',
  borderRadius: '20px', outline: 'none', fontSize: '14px'
};

const sendButtonStyle = () => ({
  background: 'none', border: 'none', color: '#4318FF', fontSize: '22px', cursor: 'pointer'
});

const StatCard = ({ icon, title, value, colors }) => (
  <div style={{ backgroundColor: colors.bgCard, padding: '20px', borderRadius: '20px', display: 'flex', alignItems: 'center', gap: '15px', boxShadow: '0 4px 12px rgba(0,0,0,0.02)' }}>
    <div style={{ width: '50px', height: '50px', borderRadius: '50%', backgroundColor: colors.primaryLight, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>
      {icon}
    </div>
    <div>
      <p style={{ color: colors.textSec, fontSize: '12px', margin: 0 }}>{title}</p>
      <h3 style={{ color: colors.textMain, fontSize: '20px', margin: 0 }}>{value}</h3>
    </div>
  </div>
);

const getStatusColor = (status, colors) => {
  const value = (status || '').toLowerCase();
  switch (value) {
    case 'resolved': return colors.success;
    case 'rejected': return '#E53E3E';
    case 'processing': return '#FFB547';
    case 'confirmed': return colors.primary;
    case 'reopened': return '#7C3AED';
    default: return colors.textMain;
  }
};

const formatStatusLabel = (status) => {
  if (!status) return 'N/A';
  return status.charAt(0).toUpperCase() + status.slice(1);
};

export default Dashboard;