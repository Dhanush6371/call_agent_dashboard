import React, { useEffect, useState } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";

function App() {
  const [stats, setStats] = useState({});
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  // Fetch data function
  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [statsResponse, ordersResponse] = await Promise.all([
        fetch("http://localhost:5000/api/stats"),
        fetch("http://localhost:5000/api/orders")
      ]);
      
      if (!statsResponse.ok || !ordersResponse.ok) {
        throw new Error('Failed to fetch data');
      }
      
      const statsData = await statsResponse.json();
      const ordersData = await ordersResponse.json();
      
      setStats(statsData);
      setOrders(ordersData);
      setLastUpdated(new Date());
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Initial fetch and set up polling
  useEffect(() => {
    fetchData(); // Fetch immediately
    
    // Set up interval for polling (every 10 seconds)
    const intervalId = setInterval(fetchData, 10000);
    
    // Clean up interval on component unmount
    return () => clearInterval(intervalId);
  }, []);

  // Manual refresh function
  

  const statusData = [
    { name: "Confirmed", value: stats.confirmed_orders || 0 },
    { name: "Delivered", value: stats.delivered_orders || 0 },
    { name: "Pending", value: (stats.total_orders || 0) - ((stats.confirmed_orders || 0) + (stats.delivered_orders || 0)) },
  ];

  const revenueData = [
    { name: "Jan", revenue: 4000 },
    { name: "Feb", revenue: 3000 },
    { name: "Mar", revenue: 2000 },
    { name: "Apr", revenue: 2780 },
    { name: "May", revenue: 1890 },
    { name: "Jun", revenue: 2390 },
  ];

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28'];

  // Format time for last updated
  const formatTime = (date) => {
    if (!date) return '';
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit'
    });
  };

  return (
    <div style={styles.app}>
      {/* Header */}
      <header style={styles.header}>
        <div style={styles.headerContent}>
          <div style={styles.brand}>
            <div style={styles.logo}>🍽️</div>
            <h1 style={styles.brandName}>Gourmet Dashboard</h1>
          </div>
          <div style={styles.headerRight}>
            <div style={styles.updateInfo}>
              {lastUpdated && (
                <span style={styles.lastUpdated}>
                  Last updated: {formatTime(lastUpdated)}
                </span>
              )}
            </div>
            
            <div style={styles.userInfo}>
              <div style={styles.userAvatar}>👤</div>
              <span style={styles.userName}>Admin</span>
            </div>
          </div>
        </div>
      </header>

      <div style={styles.container}>
        {/* Sidebar */}
        <aside style={styles.sidebar}>
          <nav style={styles.nav}>
            <button
              style={{
                ...styles.navItem,
                ...(activeTab === "dashboard" ? styles.navItemActive : {}),
              }}
              onClick={() => setActiveTab("dashboard")}
            >
              <span style={styles.navIcon}>📊</span>
              Dashboard
            </button>
            <button
              style={{
                ...styles.navItem,
                ...(activeTab === "orders" ? styles.navItemActive : {}),
              }}
              onClick={() => setActiveTab("orders")}
            >
              <span style={styles.navIcon}>📦</span>
              Orders
            </button>
            
            
          </nav>
        </aside>

        {/* Main Content */}
        <main style={styles.main}>
          {isLoading && activeTab === "dashboard" && !lastUpdated && (
            <div style={styles.loadingOverlay}>
              <div style={styles.loadingSpinner}>⏳</div>
              <p>Loading dashboard data...</p>
            </div>
          )}

          {activeTab === "dashboard" && (
            <div>
              {/* Stats Cards */}
              <div style={styles.statsGrid}>
                <div style={styles.statCard}>
                  <div style={styles.statIcon}>📈</div>
                  <div style={styles.statContent}>
                    <h3 style={styles.statLabel}>Total Revenue</h3>
                    <p style={styles.statValue}>₹{stats.revenue || 0}</p>
                    <span style={styles.statTrend}>↑ 12% from last month</span>
                  </div>
                </div>

                <div style={styles.statCard}>
                  <div style={styles.statIcon}>📦</div>
                  <div style={styles.statContent}>
                    <h3 style={styles.statLabel}>Total Orders</h3>
                    <p style={styles.statValue}>{stats.total_orders || 0}</p>
                    <span style={styles.statTrend}>↑ 8% from last month</span>
                  </div>
                </div>

                <div style={styles.statCard}>
                  <div style={styles.statIcon}>✅</div>
                  <div style={styles.statContent}>
                    <h3 style={styles.statLabel}>Completed</h3>
                    <p style={styles.statValue}>{stats.delivered_orders || 0}</p>
                    <span style={styles.statTrend}>↑ 15% from last month</span>
                  </div>
                </div>

                <div style={styles.statCard}>
                  <div style={styles.statIcon}>⏳</div>
                  <div style={styles.statContent}>
                    <h3 style={styles.statLabel}>Pending</h3>
                    <p style={styles.statValue}>{(stats.total_orders || 0) - (stats.delivered_orders || 0)}</p>
                    <span style={styles.statTrend}>↓ 5% from last month</span>
                  </div>
                </div>
              </div>

              {/* Charts Section */}
              <div style={styles.chartsGrid}>
                <div style={styles.chartCard}>
                  <h3 style={styles.chartTitle}>Order Status Distribution</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={statusData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      >
                        {statusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div style={styles.chartCard}>
                  <h3 style={styles.chartTitle}>Revenue Overview</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={revenueData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis dataKey="name" stroke="#9CA3AF" />
                      <YAxis stroke="#9CA3AF" />
                      <Tooltip 
                        contentStyle={styles.tooltip}
                        labelStyle={styles.tooltipLabel}
                      />
                      <Bar dataKey="revenue" fill="#10B981" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {activeTab === "orders" && (
            <div>
              <div style={styles.sectionHeader}>
                <h2 style={styles.sectionTitle}>Order Management</h2>
                <div style={styles.ordersHeaderRight}>
                  <span style={styles.ordersCount}>
                    {orders.length} orders total
                  </span>
                  <button style={styles.addButton}>+ New Order</button>
                </div>
              </div>

              {isLoading && orders.length === 0 ? (
                <div style={styles.loadingState}>
                  <div style={styles.loadingSpinner}>⏳</div>
                  <p>Loading orders...</p>
                </div>
              ) : (
                <div style={styles.tableContainer}>
                  <table style={styles.table}>
                    <thead style={styles.tableHeader}>
                      <tr>
                        <th style={styles.th}>Customer</th>
                        <th style={styles.th}>Phone</th>
                        <th style={styles.th}>Address</th>
                        <th style={styles.th}>Items</th>
                        <th style={styles.th}>Total</th>
                        <th style={styles.th}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((order, index) => (
                        <tr key={index} style={styles.tableRow}>
                          <td style={styles.td}>
                            <div style={styles.customerCell}>
                              <div style={styles.avatar}>👤</div>
                              <div>
                                <div style={styles.customerName}>{order.name}</div>
                                <div style={styles.customerEmail}>customer{index}@email.com</div>
                              </div>
                            </div>
                          </td>
                          <td style={styles.td}>{order.phone}</td>
                          <td style={styles.td}>
                            <div style={styles.address}>{order.address}</div>
                          </td>
                          <td style={styles.td}>
                            <div style={styles.items}>
                              {order.items.map((item, i) => (
                                <span key={i} style={styles.itemTag}>
                                  {item.name} ({item.quantity})
                                </span>
                              ))}
                            </div>
                          </td>
                          <td style={styles.td}>
                            <strong>₹{order.items.reduce((sum, item) => sum + (item.price * item.quantity), 0)}</strong>
                          </td>
                          <td style={styles.td}>
                            <span style={{
                              ...styles.statusBadge,
                              ...(index % 3 === 0 ? styles.statusDelivered : 
                                  index % 3 === 1 ? styles.statusConfirmed : styles.statusPending)
                            }}>
                              {index % 3 === 0 ? 'Delivered' : index % 3 === 1 ? 'Confirmed' : 'Pending'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

const styles = {
  app: {
    minHeight: "100vh",
    backgroundColor: "#111827",
    color: "#F9FAFB",
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  header: {
    backgroundColor: "#1F2937",
    borderBottom: "1px solid #374151",
    padding: "16px 0",
    position: "sticky",
    top: 0,
    zIndex: 100,
  },
  headerContent: {
    maxWidth: "1200px",
    margin: "0 auto",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "0 20px",
  },
  brand: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  logo: {
    fontSize: "28px",
  },
  brandName: {
    fontSize: "20px",
    fontWeight: "bold",
    margin: 0,
    background: "linear-gradient(135deg, #10B981, #3B82F6)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  },
  headerRight: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
  },
  updateInfo: {
    display: "flex",
    alignItems: "center",
  },
  lastUpdated: {
    fontSize: "12px",
    color: "#9CA3AF",
    marginRight: "12px",
  },
  refreshButton: {
    backgroundColor: "#374151",
    color: "#F9FAFB",
    border: "1px solid #4B5563",
    padding: "8px 16px",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "500",
    transition: "all 0.2s",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  refreshButtonLoading: {
    opacity: 0.7,
    cursor: "not-allowed",
  },
  userInfo: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  userAvatar: {
    width: "32px",
    height: "32px",
    borderRadius: "50%",
    backgroundColor: "#374151",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "16px",
  },
  userName: {
    fontWeight: "500",
  },
  container: {
    display: "flex",
    maxWidth: "1200px",
    margin: "0 auto",
    minHeight: "calc(100vh - 80px)",
  },
  sidebar: {
    width: "250px",
    backgroundColor: "#1F2937",
    padding: "20px 0",
  },
  nav: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
    padding: "0 16px",
  },
  navItem: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "12px 16px",
    background: "transparent",
    border: "none",
    color: "#D1D5DB",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "500",
    transition: "all 0.2s",
  },
  navItemActive: {
    backgroundColor: "#374151",
    color: "#10B981",
  },
  navIcon: {
    fontSize: "18px",
  },
  main: {
    flex: 1,
    padding: "24px",
    backgroundColor: "#111827",
    position: "relative",
  },
  loadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(17, 24, 39, 0.8)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  loadingState: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "60px 20px",
    color: "#9CA3AF",
  },
  loadingSpinner: {
    fontSize: "48px",
    marginBottom: "16px",
    animation: "spin 2s linear infinite",
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "20px",
    marginBottom: "32px",
  },
  statCard: {
    backgroundColor: "#1F2937",
    padding: "20px",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    gap: "16px",
    border: "1px solid #374151",
    transition: "transform 0.2s",
  },
  statIcon: {
    fontSize: "32px",
    padding: "12px",
    backgroundColor: "#374151",
    borderRadius: "8px",
  },
  statContent: {
    flex: 1,
  },
  statLabel: {
    margin: "0 0 8px 0",
    fontSize: "14px",
    color: "#9CA3AF",
    fontWeight: "500",
  },
  statValue: {
    margin: "0 0 4px 0",
    fontSize: "24px",
    fontWeight: "bold",
    color: "#F9FAFB",
  },
  statTrend: {
    fontSize: "12px",
    color: "#10B981",
    fontWeight: "500",
  },
  chartsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
    gap: "24px",
  },
  chartCard: {
    backgroundColor: "#1F2937",
    padding: "24px",
    borderRadius: "12px",
    border: "1px solid #374151",
  },
  chartTitle: {
    margin: "0 0 20px 0",
    fontSize: "18px",
    fontWeight: "600",
    color: "#F9FAFB",
  },
  tooltip: {
    backgroundColor: "#374151",
    border: "none",
    borderRadius: "6px",
    color: "#F9FAFB",
  },
  tooltipLabel: {
    color: "#10B981",
  },
  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "24px",
  },
  sectionTitle: {
    fontSize: "24px",
    fontWeight: "bold",
    margin: 0,
    color: "#F9FAFB",
  },
  ordersHeaderRight: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
  },
  ordersCount: {
    color: "#9CA3AF",
    fontSize: "14px",
  },
  addButton: {
    backgroundColor: "#10B981",
    color: "white",
    border: "none",
    padding: "10px 20px",
    borderRadius: "6px",
    fontWeight: "500",
    cursor: "pointer",
    transition: "background-color 0.2s",
  },
  tableContainer: {
    backgroundColor: "#1F2937",
    borderRadius: "12px",
    border: "1px solid #374151",
    overflow: "hidden",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
  },
  tableHeader: {
    backgroundColor: "#374151",
  },
  th: {
    padding: "16px",
    textAlign: "left",
    fontSize: "14px",
    fontWeight: "500",
    color: "#9CA3AF",
    borderBottom: "1px solid #374151",
  },
  tableRow: {
    borderBottom: "1px solid #374151",
    transition: "background-color 0.2s",
  },
  td: {
    padding: "16px",
    fontSize: "14px",
    color: "#D1D5DB",
  },
  customerCell: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  avatar: {
    width: "32px",
    height: "32px",
    borderRadius: "50%",
    backgroundColor: "#374151",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "14px",
  },
  customerName: {
    fontWeight: "500",
    color: "#F9FAFB",
  },
  customerEmail: {
    fontSize: "12px",
    color: "#9CA3AF",
  },
  address: {
    maxWidth: "150px",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  items: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  itemTag: {
    backgroundColor: "#374151",
    padding: "4px 8px",
    borderRadius: "4px",
    fontSize: "12px",
  },
  statusBadge: {
    padding: "4px 12px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "500",
    color: "white",
  },
  statusDelivered: {
    backgroundColor: "#10B981",
  },
  statusConfirmed: {
    backgroundColor: "#3B82F6",
  },
  statusPending: {
    backgroundColor: "#F59E0B",
  },
};

// Add CSS animation for spinner
const styleSheet = document.styleSheets[0];
styleSheet.insertRule(`
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`, styleSheet.cssRules.length);

export default App;