import React, { useState, useEffect } from "react";
import { Table, Tag, Button, Card, message, Dropdown } from "antd";
import { 
  UserOutlined, 
  EnvironmentOutlined, 
  ClockCircleOutlined, 
  MoreOutlined,
  CheckCircleOutlined,
  SyncOutlined,
  CarOutlined,
  InboxOutlined,
  FileTextOutlined
} from "@ant-design/icons";
import { api } from "../../api/api";
import { useTranslation } from "react-i18next";
import OrderStats from "../../components/admin/OrderStats";
import OrderFilters from "../../components/admin/OrderFilters";

const OrdersManagement = () => {
  const { t } = useTranslation();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("new");

  const statusMap = {
    new: { color: "blue", text: "YANGI", icon: <ClockCircleOutlined /> },
    accepted: { color: "purple", text: "QABUL QILINDI", icon: <CheckCircleOutlined /> },
    preparing: { color: "gold", text: "TAYYORLANMOQDA", icon: <SyncOutlined spin /> },
    shipping: { color: "orange", text: "YETKAZILMOQDA", icon: <CarOutlined /> },
    delivered: { color: "green", text: "YETKAZILDI", icon: <CheckCircleOutlined /> },
    archived: { color: "default", text: "ARXIVLAND", icon: <InboxOutlined /> },
  };

  const fetchOrders = async () => {
    try {
      const response = await api.get("orders");
      // Barcha faol buyurtmalar (arxivlanmagan)
      const activeOrders = response.data
        .filter(o => o.status !== "archived")
        .sort((a, b) => new Date(b.date) - new Date(a.date));
      setOrders(activeOrders);
    } catch (error) {
      message.error("Buyurtmalarni yuklashda xatolik yuz berdi");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (id, newStatus) => {
    try {
      await api.patch(`orders/${id}`, { status: newStatus });
      message.success("Holat muvaffaqiyatli yangilandi");
      fetchOrders();
    } catch (error) {
      message.error("Holatni yangilashda xatolik");
    }
  };

  const filteredOrders = orders.filter(o => o.status === filter);

  const stats = {
    new: orders.filter(o => o.status === "new").length,
    accepted: orders.filter(o => o.status === "accepted").length,
    preparing: orders.filter(o => o.status === "preparing").length,
    shipping: orders.filter(o => o.status === "shipping").length,
    delivered: orders.filter(o => o.status === "delivered").length,
  };

  const columns = [
    {
      title: "BUYURTMA",
      dataIndex: "id",
      key: "id",
      render: (id, record) => (
        <div className="flex flex-col">
          <span className="font-black text-blue-700 italic tracking-tighter text-base">ORD-{id.substring(0, 4).toUpperCase()}</span>
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">
            {new Date(record.date).toLocaleDateString()} {new Date(record.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      ),
    },
    {
      title: "MIJOZ VA MANZIL",
      dataIndex: "username",
      key: "username",
      render: (username, record) => (
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <UserOutlined className="text-gray-400 text-xs" />
            <span className="font-black text-gray-800 text-sm">{username || "Mehmon"}</span>
          </div>
          <div className="flex items-center gap-2">
            <EnvironmentOutlined className="text-gray-300 text-[10px]" />
            <span className="text-[10px] text-gray-400 font-medium truncate max-w-[200px]">{record.address || "Manzil ko'rsatilmagan"}</span>
          </div>
        </div>
      ),
    },
    {
      title: "SUMMA",
      dataIndex: "total",
      key: "total",
      render: (total) => (
        <div className="flex items-baseline gap-1">
          <span className="font-black text-gray-900 text-lg tracking-tighter">{Number(total).toLocaleString()}</span>
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">SO'M</span>
        </div>
      ),
    },
    {
      title: "HOLAT",
      dataIndex: "status",
      key: "status",
      render: (status) => {
        const config = statusMap[status] || statusMap.new;
        return (
          <Tag 
            color={config.color} 
            icon={config.icon}
            className="rounded-full px-4 py-1 border-none font-black text-[10px] flex items-center gap-2 w-fit shadow-sm"
            style={{ backgroundColor: `${config.color === 'default' ? '#f0f0f0' : ''}` }}
          >
            {config.text}
          </Tag>
        );
      },
    },
    {
      title: "AMALLAR",
      key: "actions",
      render: (_, record) => {
        const menuItems = Object.entries(statusMap).map(([key, value]) => ({
          key,
          label: value.text,
          icon: value.icon,
        }));

        return (
          <Dropdown
            menu={{
              items: menuItems,
              onClick: ({ key }) => handleStatusChange(record.id, key),
            }}
            trigger={['click']}
          >
            <Button 
              className="rounded-xl border-dashed border-gray-200 bg-gray-50/50 hover:bg-white font-black text-[10px] uppercase tracking-widest flex items-center gap-2"
            >
              <MoreOutlined /> HOLAT
            </Button>
          </Dropdown>
        );
      },
    },
  ];

  return (
    <div className="p-8 space-y-8 bg-[#f9fafb] min-h-screen">
      <OrderStats t={t} stats={stats} />

      <div>
        <h2 className="text-xl font-bold mb-4">Barcha joriy buyurtmalar</h2>
        <Card className="rounded-[40px] shadow-sm border-none p-2 ant-card-body-p0">
          <Table 
            columns={columns} 
            dataSource={orders} 
            loading={loading}
            rowKey="id"
            pagination={{ pageSize: 4, className: "px-6" }}
            className="admin-orders-table"
          />
        </Card>
      </div>

      <OrderFilters 
        filter={filter} 
        setFilter={setFilter} 
        items={[
          { id: 'new', label: t('new', 'Yangi'), icon: <ClockCircleOutlined /> },
          { id: 'accepted', label: t('accepted', 'Qabul qilindi'), icon: <CheckCircleOutlined /> },
          { id: 'preparing', label: t('preparing', 'Tayyorlanmoqda'), icon: <SyncOutlined /> },
          { id: 'shipping', label: t('shipping', 'Yetkazilmoqda'), icon: <CarOutlined /> },
          { id: 'delivered', label: t('delivered', 'Yetkazildi'), icon: <CheckCircleOutlined /> },
        ]}
      />

      <div>
        <h2 className="text-xl font-bold mb-4">Filterlangan buyurtmalar</h2>
        <Card className="rounded-[40px] shadow-sm border-none p-2 ant-card-body-p0">
          <Table 
            columns={columns} 
            dataSource={filteredOrders} 
            loading={loading}
            rowKey={(record) => record.id + "-filtered"}
            pagination={{ pageSize: 4, className: "px-6" }}
            className="admin-orders-table"
          />
        </Card>
      </div>
      
      <style jsx="true">{`
        .admin-orders-table .ant-table-thead > tr > th {
          background: transparent;
          border-bottom: 2px solid #f1f5f9;
          color: #94a3b8;
          font-weight: 800;
          font-size: 10px;
          letter-spacing: 0.1em;
          padding: 24px;
        }
        .admin-orders-table .ant-table-tbody > tr > td {
          padding: 20px 24px;
        }
        .admin-orders-table .ant-table-tbody > tr:hover > td {
          background: #f8fafc !important;
        }

        /* Dropdown Hover Fix */
        .ant-dropdown-menu {
          padding: 8px !important;
          border-radius: 16px !important;
          border: 1px solid #f1f5f9 !important;
          box-shadow: 0 10px 25px rgba(0,0,0,0.05) !important;
        }
        .ant-dropdown-menu-item {
          border-radius: 10px !important;
          padding: 10px 16px !important;
          transition: all 0.2s ease !important;
        }
        .ant-dropdown-menu-item:hover, 
        .ant-dropdown-menu-item-active {
          background-color: #f0f7ff !important;
          color: #3b82f6 !important;
        }
      `}</style>
    </div>
  );
};

export default OrdersManagement;
