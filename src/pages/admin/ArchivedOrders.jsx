import React, { useState, useEffect } from "react";
import { Table, Tag, Card, message } from "antd";
import { 
  UserOutlined, 
  EnvironmentOutlined,
  InboxOutlined
} from "@ant-design/icons";
import { api } from "../../api/api";
import { useTranslation } from "react-i18next";

const ArchivedOrders = () => {
  const { t } = useTranslation();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      const response = await api.get("orders");
      // Filter ONLY archived and sort by date descending
      const sorted = response.data
        .filter(o => o.status === "archived")
        .sort((a, b) => new Date(b.date) - new Date(a.date));
      setOrders(sorted);
    } catch (error) {
      message.error("Arxivlangan buyurtmalarni yuklashda xatolik yuz berdi");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const columns = [
    {
      title: "BUYURTMA",
      dataIndex: "id",
      key: "id",
      render: (id, record) => (
        <div className="flex flex-col">
          <span className="font-black text-gray-400 italic tracking-tighter text-base">ORD-{id.substring(0, 4).toUpperCase()}</span>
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
            <span className="font-black text-gray-500 text-sm">{username || "Mehmon"}</span>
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
          <span className="font-black text-gray-400 text-lg tracking-tighter">{Number(total).toLocaleString()}</span>
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">SO'M</span>
        </div>
      ),
    },
    {
      title: "HOLAT",
      dataIndex: "status",
      key: "status",
      render: () => (
        <Tag 
          color="default" 
          icon={<InboxOutlined />}
          className="rounded-full px-4 py-1 border-none font-black text-[10px] flex items-center gap-2 w-fit shadow-sm"
          style={{ backgroundColor: '#f0f0f0' }}
        >
          ARXIVLANDI
        </Tag>
      ),
    },
  ];

  return (
    <div className="p-8 space-y-8 bg-[#f9fafb] min-h-screen">
      <div>
        <h2 className="text-2xl font-black text-gray-800">Arxivlangan Buyurtmalar</h2>
        <p className="text-gray-500 text-sm">Barcha yopilgan va arxivga o'tkazilgan buyurtmalar ro'yxati</p>
      </div>

      <Card className="rounded-[40px] shadow-sm border-none p-2 ant-card-body-p0">
        <Table 
          columns={columns} 
          dataSource={orders} 
          loading={loading}
          rowKey="id"
          pagination={{ pageSize: 8, className: "px-6" }}
          className="admin-orders-table opacity-75"
        />
      </Card>
      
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
      `}</style>
    </div>
  );
};

export default ArchivedOrders;
