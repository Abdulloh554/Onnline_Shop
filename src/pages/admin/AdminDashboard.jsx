import { useEffect, useState, useMemo } from "react";
import { api } from "../../api/api";
import { useTranslation } from "react-i18next";
import {
  MdShoppingCart,
  MdPeople,
  MdInventory2,
  MdTrendingUp,
  MdArrowUpward,
  MdReceipt,
  MdAttachMoney,
} from "react-icons/md";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const MONTH_NAMES = [
  "Yanvar", "Fevral", "Mart", "Aprel", "May", "Iyun",
  "Iyul", "Avgust", "Sentyabr", "Oktyabr", "Noyabr", "Dekabr",
];

const AdminDashboard = () => {
  const { t, i18n } = useTranslation();
  const [stats, setStats] = useState({
    products: 0,
    users: 0,
    orders: 0,
    revenue: 0,
  });
  const [loading, setLoading] = useState(true);
  const [recentProducts, setRecentProducts] = useState([]);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [products, users, ordersRes] = await Promise.all([
          api.get("products"),
          api.get("users"),
          api.get("orders"),
        ]);

        const allOrders = ordersRes.data || [];
        const totalRevenue = allOrders.reduce(
          (sum, o) => sum + (parseFloat(o.total) || 0),
          0
        );

        setStats({
          products: products.data.length,
          users: users.data.length,
          orders: allOrders.length,
          revenue: totalRevenue,
        });
        setRecentProducts(products.data.slice(0, 5));
        setOrders(allOrders);
      } catch (err) {
        console.error("Dashboard stats error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  // Haqiqiy orderlarga asoslanib oylik grafik ma'lumotlari
  const chartData = useMemo(() => {
    const currentYear = new Date().getFullYear();

    // Joriy yil orderlarini olamiz
    const thisYearOrders = orders.filter((o) => {
      if (!o.date) return false;
      return new Date(o.date).getFullYear() === currentYear;
    });

    // Har oy uchun savdo summasini hisoblaymiz
    const monthly = Array.from({ length: 12 }, (_, i) => ({
      name: MONTH_NAMES[i],
      savdo: 0,
      buyurtma: 0,
    }));

    thisYearOrders.forEach((o) => {
      const month = new Date(o.date).getMonth(); // 0-11
      monthly[month].savdo += parseFloat(o.total) || 0;
      monthly[month].buyurtma += 1;
    });

    // Faqat birinchi ma'lumotli oydan hozirgacha bo'lgan oylarni ko'rsatamiz
    const currentMonth = new Date().getMonth();
    return monthly.slice(0, currentMonth + 1);
  }, [orders]);

  const cards = [
    {
      label: t("total_products", "Jami Mahsulotlar"),
      value: stats.products,
      icon: <MdInventory2 />,
      gradient: "linear-gradient(135deg, #00d2ff 0%, #3a7bd5 100%)",
      bg: "rgba(0, 210, 255, 0.08)",
      suffix: " ta",
    },
    {
      label: t("users", "Foydalanuvchilar"),
      value: stats.users,
      icon: <MdPeople />,
      gradient: "linear-gradient(135deg, #a855f7 0%, #6366f1 100%)",
      bg: "rgba(168, 85, 247, 0.08)",
      suffix: " ta",
    },
    {
      label: t("total_orders", "Jami Buyurtmalar"),
      value: stats.orders,
      icon: <MdReceipt />,
      gradient: "linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)",
      bg: "rgba(245, 158, 11, 0.08)",
      suffix: " ta",
    },
    {
      label: t("total_revenue", "Jami Daromad"),
      value: `$${stats.revenue.toFixed(0)}`,
      icon: <MdAttachMoney />,
      gradient: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
      bg: "rgba(16, 185, 129, 0.08)",
      suffix: "",
    },
  ];

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
        <p style={styles.loadingText}>Ma'lumotlar yuklanmoqda...</p>
      </div>
    );
  }

  return (
    <div style={styles.wrapper}>
      {/* Welcome Banner */}
      <div style={styles.welcomeBanner}>
        <div>
          <h2 style={styles.welcomeTitle}>{t("welcome_admin", "Xush kelibsiz, Admin! 👋")}</h2>
          <p style={styles.welcomeSubtitle}>
            {t("dashboard_subtitle", "Do'koningizning bugungi ko'rsatkichlari")}
          </p>
        </div>
        <div style={styles.dateBox}>
          {new Date().toLocaleDateString("uz-UZ", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </div>
      </div>

      {/* Stats Cards */}
      <div style={styles.statsGrid}>
        {cards.map((card, i) => (
          <div key={i} style={{ ...styles.statCard, background: card.bg }}>
            <div style={{ ...styles.iconBox, background: card.gradient }}>
              {card.icon}
            </div>
            <div style={styles.statInfo}>
              <p style={styles.statLabel}>{card.label}</p>
              <h3 style={styles.statValue}>
                {card.value}
                {card.suffix}
              </h3>
              <span style={styles.statBadge}>
                <MdArrowUpward style={{ fontSize: "12px" }} /> {t("active", "Aktiv")}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div style={styles.chartCard}>
        <div style={styles.tableHeader}>
          <h3 style={styles.tableTitle}>{t("monthly_sales_chart", "Oylik Savdolar Grafikasi")}</h3>
          <span style={styles.tableCount}>
            {new Date().getFullYear()}-yil
          </span>
        </div>

        {chartData.length === 0 || chartData.every((d) => d.savdo === 0) ? (
          <div style={styles.emptyChart}>
            📊 Hali buyurtmalar mavjud emas
          </div>
        ) : (
          <div style={{ width: "100%", height: 300 }}>
            <ResponsiveContainer>
              <AreaChart
                data={chartData}
                margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E5E7EB"
                />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#6B7280", fontSize: 12 }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#6B7280", fontSize: 12 }}
                  dx={-10}
                  tickFormatter={(val) => `$${val}`}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "none",
                    boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                  }}
                  formatter={(value, name) => [
                    name === "savdo" ? `$${value.toFixed(2)}` : value,
                    name === "savdo" ? "Savdo" : "Buyurtmalar",
                  ]}
                  labelStyle={{ fontWeight: 700, color: "#1a1a2e" }}
                />
                <Area
                  type="monotone"
                  dataKey="savdo"
                  stroke="#3b82f6"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorSavdo)"
                />
                <defs>
                  <linearGradient
                    id="colorSavdo"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Buyurtmalar soni per month */}
        {chartData.some((d) => d.buyurtma > 0) && (
          <div style={styles.monthSummary}>
            {chartData.map((d, i) =>
              d.buyurtma > 0 ? (
                <div key={i} style={styles.monthBadge}>
                  <span style={styles.monthName}>{d.name}</span>
                  <span style={styles.monthOrders}>{d.buyurtma} buyurtma</span>
                  <span style={styles.monthRevenue}>${d.savdo.toFixed(0)}</span>
                </div>
              ) : null
            )}
          </div>
        )}
      </div>

      {/* Recent Products Table */}
      <div style={styles.tableCard}>
        <div style={styles.tableHeader}>
          <h3 style={styles.tableTitle}>{t("recent_products", "So'nggi mahsulotlar")}</h3>
          <span style={styles.tableCount}>{stats.products} ta</span>
        </div>
        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <thead>
              <tr style={styles.tableHead}>
                <th style={styles.th}>Rasm</th>
                <th style={styles.th}>Nomi</th>
                <th style={styles.th}>Kategoriya</th>
                <th style={styles.th}>Narxi</th>
              </tr>
            </thead>
            <tbody>
              {recentProducts.map((p) => (
                <tr key={p.id} style={styles.tableRow}>
                  <td style={styles.td}>
                    <img
                      src={p.image}
                      alt={p.title_en}
                      style={styles.productImg}
                      onError={(e) =>
                        (e.target.src = "https://picsum.photos/40")
                      }
                    />
                  </td>
                  <td style={styles.td}>
                    <span style={styles.productName}>{p[`title_${i18n.language}`] || p.title_uz}</span>
                  </td>
                  <td style={styles.td}>
                    <span style={styles.categoryBadge}>{p[`category_${i18n.language}`] || p.category_uz}</span>
                  </td>
                  <td style={styles.td}>
                    <span style={styles.price}>${p.price}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const styles = {
  wrapper: {
    display: "flex",
    flexDirection: "column",
    gap: "24px",
  },
  loadingContainer: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    height: "300px",
    gap: "16px",
  },
  spinner: {
    width: "40px",
    height: "40px",
    border: "4px solid rgba(0,210,255,0.2)",
    borderTop: "4px solid #00d2ff",
    borderRadius: "50%",
    animation: "spin 0.8s linear infinite",
  },
  loadingText: {
    color: "#888",
    fontSize: "14px",
  },
  welcomeBanner: {
    background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)",
    borderRadius: "20px",
    padding: "28px 32px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
    flexWrap: "wrap",
    gap: "16px",
  },
  welcomeTitle: {
    color: "#fff",
    fontSize: "22px",
    fontWeight: "700",
    margin: "0 0 6px 0",
  },
  welcomeSubtitle: {
    color: "rgba(255,255,255,0.6)",
    fontSize: "14px",
    margin: 0,
  },
  dateBox: {
    background: "rgba(255,255,255,0.08)",
    color: "rgba(255,255,255,0.8)",
    padding: "10px 18px",
    borderRadius: "12px",
    fontSize: "13px",
    border: "1px solid rgba(255,255,255,0.1)",
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "20px",
  },
  statCard: {
    background: "#fff",
    borderRadius: "16px",
    padding: "22px",
    display: "flex",
    alignItems: "center",
    gap: "18px",
    border: "1px solid rgba(0,0,0,0.05)",
    boxShadow: "0 4px 20px rgba(0,0,0,0.04)",
    transition: "transform 0.2s, box-shadow 0.2s",
  },
  iconBox: {
    width: "52px",
    height: "52px",
    borderRadius: "14px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "24px",
    color: "#fff",
    flexShrink: 0,
  },
  statInfo: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  statLabel: {
    color: "#888",
    fontSize: "13px",
    margin: 0,
    fontWeight: "500",
  },
  statValue: {
    fontSize: "26px",
    fontWeight: "800",
    margin: 0,
    color: "#1a1a2e",
    lineHeight: 1,
  },
  statBadge: {
    display: "inline-flex",
    alignItems: "center",
    gap: "3px",
    fontSize: "11px",
    color: "#10b981",
    fontWeight: "600",
  },
  chartCard: {
    background: "#fff",
    borderRadius: "20px",
    padding: "24px 28px",
    boxShadow: "0 4px 20px rgba(0,0,0,0.04)",
    border: "1px solid rgba(0,0,0,0.05)",
  },
  emptyChart: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    height: "200px",
    color: "#aaa",
    fontSize: "16px",
  },
  monthSummary: {
    display: "flex",
    flexWrap: "wrap",
    gap: "10px",
    marginTop: "16px",
    paddingTop: "16px",
    borderTop: "1px solid #f0f2f5",
  },
  monthBadge: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    background: "rgba(59,130,246,0.06)",
    border: "1px solid rgba(59,130,246,0.15)",
    borderRadius: "12px",
    padding: "10px 16px",
    gap: "4px",
    minWidth: "100px",
  },
  monthName: {
    fontSize: "12px",
    fontWeight: "700",
    color: "#3b82f6",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  monthOrders: {
    fontSize: "13px",
    fontWeight: "600",
    color: "#1a1a2e",
  },
  monthRevenue: {
    fontSize: "13px",
    fontWeight: "700",
    color: "#10b981",
  },
  tableCard: {
    background: "#fff",
    borderRadius: "20px",
    padding: "28px",
    boxShadow: "0 4px 20px rgba(0,0,0,0.04)",
    border: "1px solid rgba(0,0,0,0.05)",
  },
  tableHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "20px",
  },
  tableTitle: {
    fontSize: "17px",
    fontWeight: "700",
    color: "#1a1a2e",
    margin: 0,
  },
  tableCount: {
    background: "rgba(0,210,255,0.1)",
    color: "#0099bb",
    padding: "4px 12px",
    borderRadius: "999px",
    fontSize: "13px",
    fontWeight: "600",
  },
  tableWrapper: {
    overflowX: "auto",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
  },
  tableHead: {
    background: "#f8f9fc",
  },
  th: {
    padding: "12px 16px",
    textAlign: "left",
    fontSize: "12px",
    fontWeight: "700",
    color: "#888",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    borderBottom: "1px solid #f0f2f5",
  },
  tableRow: {
    borderBottom: "1px solid #f8f9fc",
    transition: "background 0.15s",
  },
  td: {
    padding: "14px 16px",
    verticalAlign: "middle",
  },
  productImg: {
    width: "42px",
    height: "42px",
    borderRadius: "10px",
    objectFit: "cover",
    border: "1px solid #f0f2f5",
  },
  productName: {
    fontWeight: "600",
    color: "#1a1a2e",
    fontSize: "14px",
  },
  categoryBadge: {
    background: "rgba(58,123,213,0.08)",
    color: "#3a7bd5",
    padding: "4px 10px",
    borderRadius: "6px",
    fontSize: "12px",
    fontWeight: "600",
  },
  price: {
    fontWeight: "700",
    color: "#1a1a2e",
    fontSize: "15px",
  },
};

export default AdminDashboard;