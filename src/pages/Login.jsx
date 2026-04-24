import React, { useState, useEffect } from 'react';
import { Form, Input, Button, message, Tag, Spin } from 'antd';
import { UserOutlined, LockOutlined, LoginOutlined, LogoutOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/api';

function Login() {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const { user, login, logout } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const response = await api.get(`users?username=${values.username}&password=${values.password}`);
      const users = response.data;
      
      if (users.length > 0) {
        login(users[0]);
        message.success(t('login_success', 'Muvaffaqiyatli kirdingiz!'));
        navigate("/");
      } else {
        message.error(t('login_error', 'Login yoki parol noto\'g\'ri!'));
      }
    } catch (error) {
      console.error(error);
      message.error(t('server_error', 'Server bilan aloqa xatosi!'));
    } finally {
      setLoading(false);
    }
  };

  // Agar user login bo'lgan bo'lsa profil va order history ko'rsatish
  const ProfileSection = () => {
    const [orders, setOrders] = useState([]);
    const [ordersLoading, setOrdersLoading] = useState(true);

    useEffect(() => {
      const fetchOrders = async () => {
        try {
          const res = await api.get(`/orders`);
          // O'zimiz filterlaymiz ID yoki Username bo'yicha (ID adashib yozilgan bo'lsa xam topadi)
          const userOrders = res.data.filter(o => 
             String(o.userId) === String(user.id) || 
             String(o.username) === String(user.username)
          );
          // Eng yangi buyurtmalar birinchi chiqishi uchun
          const sortedOrders = userOrders.sort((a,b) => new Date(b.date) - new Date(a.date));
          setOrders(sortedOrders);
        } catch (error) {
          console.error(error);
        } finally {
          setOrdersLoading(false);
        }
      };
      if (user?.id) fetchOrders();
    }, []);

    const getStatusColor = (status) => {
      switch(status) {
        case 'new': return 'blue';
        case 'accepted': return 'cyan';
        case 'packing': return 'purple';
        case 'shipping': return 'orange';
        case 'delivered': return 'green';
        case 'archived': return 'default';
        default: return 'default';
      }
    };

    return (
      <section className="py-4 md:py-8 font-sans neu-bg flex flex-col items-center min-h-screen">
        <div className="w-full max-w-4xl px-6">
          <div className="flex flex-col md:flex-row gap-8 items-start">
            
            {/* Chap tomonda Profil Kartochka */}
            <div className="w-full md:w-1/3 neu-flat rounded-[40px] p-8 text-center bg-white/40 sticky top-24">
              <div className="w-24 h-24 mx-auto mb-6 neu-convex rounded-full flex items-center justify-center">
                <UserOutlined className="text-4xl text-blue-500" />
              </div>
              <h1 className="text-2xl font-black neu-text uppercase mb-2">
                {t('profile', 'Profil')}
              </h1>
              <p className="text-lg font-bold neu-text mb-8 opacity-70">
                {user.username}
              </p>
              <Button
                icon={<LogoutOutlined />}
                onClick={logout}
                className="w-full neu-convex h-14 rounded-full border-none text-sm font-black uppercase text-red-500 hover:text-white hover:bg-red-500 transition-all"
              >
                {t('logout', 'Chiqish')}
              </Button>
            </div>

            {/* O'ng tomonda Buyurtmalar Tarixi */}
            <div className="w-full md:w-2/3">
              <h2 className="text-2xl font-black mb-6 uppercase tracking-widest">{t('order_history', 'Buyurtmalar Tarixi')}</h2>
              
              {ordersLoading ? (
                 <div className="flex justify-center p-12"><Spin size="large" /></div>
              ) : orders.length === 0 ? (
                 <div className="neu-flat rounded-[30px] p-12 text-center bg-white/30">
                    <p className="text-lg font-bold opacity-50 uppercase tracking-widest">{t('no_orders', 'Hali buyurtma qilmadingiz')}</p>
                 </div>
              ) : (
                 <div className="space-y-6">
                    {orders.map(order => (
                       <div key={order.id} className="neu-flat rounded-[30px] p-6 bg-white/60">
                          <div className="flex justify-between items-start border-b border-gray-200 pb-4 mb-4">
                             <div>
                                <p className="text-xs font-black uppercase text-gray-400 mb-1">Buyurtma #{order.id}</p>
                                <p className="text-sm font-bold opacity-80">{new Date(order.date).toLocaleString('uz-UZ')}</p>
                             </div>
                             <Tag color={getStatusColor(order.status)} className="px-3 py-1 rounded-full uppercase font-black tracking-wider border-none shadow-sm">
                                {order.status}
                             </Tag>
                          </div>
                          
                          <div className="mb-4">
                             {(order.items || []).map((item, idx) => (
                                <div key={idx} className="flex justify-between items-center py-2 text-sm">
                                   <span className="font-bold opacity-80">{item.quantity}x {item.title || "Mahsulot"}</span>
                                   <span className="font-black text-blue-500">${(Number(item.quantity || 0) * Number(item.price || 0)).toFixed(2)}</span>
                                </div>
                             ))}
                          </div>
                          
                          <div className="flex justify-between items-center pt-4 border-t border-gray-200">
                             <span className="font-black uppercase tracking-widest opacity-60">Jami summasi:</span>
                             <span className="text-2xl font-black text-blue-600">${order.total?.toFixed(2) || 0}</span>
                          </div>
                       </div>
                    ))}
                 </div>
              )}
            </div>

          </div>
        </div>
      </section>
    );
  };

  if (user) {
    return <ProfileSection />;
  }

  return (
    <section className="py-4 md:py-8 font-sans neu-bg flex items-center justify-center">
      <div className="w-full max-w-md px-6">

        <div className="text-center mb-10">
          <div className="w-24 h-24 mx-auto mb-6 neu-convex rounded-full flex items-center justify-center">
            <UserOutlined className="text-4xl text-blue-500" />
          </div>

          <h1 className="text-3xl font-black neu-text uppercase">
            {t('login', 'Kirish')}
          </h1>
        </div>

        <div className="neu-flat rounded-[40px] p-10">
          <Form form={form} layout="vertical" onFinish={onFinish}>

            <Form.Item 
              name="username" 
              label={t('username_label', 'Foydalanuvchi nomi')} 
              rules={[{ required: true, message: t('username_required', 'Iltimos, foydalanuvchi nomini kiriting!') }]}
            >
              <Input prefix={<UserOutlined />} className="neu-pressed rounded-[20px]" />
            </Form.Item>

            <Form.Item 
              name="password" 
              label={t('password_label', 'Parol')} 
              rules={[
                { required: true, message: t('password_required', 'Iltimos, parolingizni kiriting!') },
              ]}
            >
              <Input.Password prefix={<LockOutlined />} className="neu-pressed rounded-[20px]" />
            </Form.Item>

            <Button
              htmlType="submit"
              loading={loading}
              icon={<LoginOutlined />}
              className="w-full neu-convex h-14 rounded-full border-none"
            >
              {t('login_btn', 'Kirish')}
            </Button>

          </Form>

          <div className="text-center mt-6">
            <span className="neu-text opacity-60 text-sm">
              {t('no_account', "Akkauntingiz yo'qmi?")}{' '}
            </span>
            <Link to="/register" className="text-blue-500 font-bold text-sm hover:underline">
              {t('register_link', "Ro'yxatdan o'tish")}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Login;