import { useState, useEffect } from "react";
import { getUsers, deleteUser, postUser, editUser } from "../../api/UsersApi";
import { MdDelete, MdSearch, MdPeople, MdAdd, MdEdit, MdClose, MdPerson, MdLock, MdVisibility, MdVisibilityOff } from "react-icons/md";
import { message } from "antd";

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showPasswordSecret, setShowPasswordSecret] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    role: "user"
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const data = await getUsers();
      setUsers(data || []);
    } catch (error) {
      console.error("Error fetching users:", error);
      message.error("Foydalanuvchilarni yuklashda xatolik yuz berdi");
    } finally {
      setLoading(false);
    }
  };

  const handleAddUser = async () => {
    if (!formData.username.trim() || !formData.password.trim()) {
      message.warning("Barcha maydonlarni to'ldiring");
      return;
    }

    setSaving(true);
    try {
      const newUser = {
        ...formData,
        id: Date.now().toString()
      };
      await postUser(newUser);
      message.success("Foydalanuvchi muvaffaqiyatli qo'shildi");
      setShowAddModal(false);
      resetForm();
      fetchUsers();
    } catch (error) {
      console.error("Error adding user:", error);
      message.error("Foydalanuvchini qo'shishda xatolik yuz berdi");
    } finally {
      setSaving(false);
    }
  };

  const handleEditUser = async () => {
    if (!formData.username.trim()) {
      message.warning("Username bo'sh bo'lishi mumkin emas");
      return;
    }

    setSaving(true);
    try {
      const updateData = { ...formData };
      if (!updateData.password) delete updateData.password;

      await editUser(selectedUser.id, updateData);
      message.success("Ma'lumotlar yangilandi");
      setShowEditModal(false);
      resetForm();
      fetchUsers();
    } catch (error) {
      console.error("Error editing user:", error);
      message.error("Tahrirlashda xatolik yuz berdi");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteUser = async () => {
    setDeleting(true);
    try {
      await deleteUser(selectedUser.id);
      message.success("Foydalanuvchi o'chirildi");
      setShowDeleteConfirm(false);
      setSelectedUser(null);
      fetchUsers();
    } catch (error) {
      console.error("Error deleting user:", error);
      message.error("O'chirishda xatolik yuz berdi");
    } finally {
      setDeleting(false);
    }
  };

  const openEditModal = (user) => {
    setSelectedUser(user);
    setFormData({
      username: user.username,
      password: "",
      role: user.role || "user"
    });
    setShowEditModal(true);
  };

  const resetForm = () => {
    setFormData({ username: "", password: "", role: "user" });
    setSelectedUser(null);
    setShowPasswordSecret(false);
  };

  const filteredUsers = users.filter((u) =>
    u.username?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={styles.wrapper}>
      {/* Header */}
      <div style={styles.pageHeader}>
        <div>
          <h1 style={styles.pageTitle}>Foydalanuvchilar</h1>
          <p style={styles.pageSubtitle}>{users.length} ta ro'yxatdan o'tgan foydalanuvchi</p>
        </div>
        <button style={styles.addBtn} onClick={() => { resetForm(); setShowAddModal(true); }}>
          <MdAdd fontSize="20px" />
          Qo'shish
        </button>
      </div>

      {/* Search */}
      <div style={styles.searchBox}>
        <MdSearch style={styles.searchIcon} />
        <input
          type="text"
          placeholder="Foydalanuvchini qidirish..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={styles.searchInput}
        />
      </div>

      {/* Users Table */}
      {loading ? (
        <div style={styles.loadingBox}>
          <div style={styles.spinner}></div>
          <p style={{ color: "#888", marginTop: "12px" }}>Yuklanmoqda...</p>
        </div>
      ) : filteredUsers.length === 0 ? (
        <div style={styles.emptyBox}>
          <p style={{ color: "#999", fontSize: "16px" }}>Foydalanuvchi topilmadi</p>
        </div>
      ) : (
        <div style={styles.tableCard}>
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr style={styles.tableHead}>
                  <th style={styles.th}>ID</th>
                  <th style={styles.th}>Username</th>
                  <th style={styles.th}>Roli</th>
                  <th style={styles.th}>Amallar</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id} style={styles.tableRow}>
                    <td style={styles.td}>
                      <span style={styles.userId}>#{user.id}</span>
                    </td>
                    <td style={styles.td}>
                      <div style={styles.userCell}>
                        <div style={styles.avatar}>
                          {user.username?.charAt(0).toUpperCase()}
                        </div>
                        <span style={styles.userName}>{user.username}</span>
                      </div>
                    </td>
                    <td style={styles.td}>
                      <span style={{
                        ...styles.roleBadge,
                        background: user.username === 'admin' ? '#fef2f2' : '#f0f9ff',
                        color: user.username === 'admin' ? '#ef4444' : '#0ea5e9',
                        borderColor: user.username === 'admin' ? '#fee2e2' : '#e0f2fe'
                      }}>
                        {user.username === 'admin' ? 'Administrator' : 'Foydalanuvchi'}
                      </span>
                    </td>
                    <td style={styles.td}>
                      <div style={{ display: "flex", gap: "8px" }}>
                        <button
                          style={styles.editBtn}
                          onClick={() => openEditModal(user)}
                          disabled={user.username === "admin"}
                        >
                          <MdEdit />
                        </button>
                        <button
                          style={styles.deleteBtn}
                          onClick={() => {
                            setSelectedUser(user);
                            setShowDeleteConfirm(true);
                          }}
                          disabled={user.username === "admin"}
                        >
                          <MdDelete />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {(showAddModal || showEditModal) && (
        <div style={styles.overlay} onClick={() => { setShowAddModal(false); setShowEditModal(false); }}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>
                {showAddModal ? "Yangi foydalanuvchi" : "Tahrirlash"}
              </h2>
              <button style={styles.closeBtn} onClick={() => { setShowAddModal(false); setShowEditModal(false); }}>
                <MdClose />
              </button>
            </div>
            <div style={styles.modalBody}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Username</label>
                <div style={styles.inputWrap}>
                  <MdPerson style={styles.inputIcon} />
                  <input
                    type="text"
                    placeholder="Username kiriting"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    style={styles.input}
                  />
                </div>
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>{showEditModal ? "Yangi parol (ixtiyoriy)" : "Parol"}</label>
                <div style={styles.inputWrap}>
                  <MdLock style={styles.inputIcon} />
                  <input
                    type={showPasswordSecret ? "text" : "password"}
                    placeholder="Parol kiriting"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    style={styles.input}
                  />
                  <button
                    type="button"
                    style={styles.eyeBtn}
                    onClick={() => setShowPasswordSecret(!showPasswordSecret)}
                  >
                    {showPasswordSecret ? <MdVisibilityOff /> : <MdVisibility />}
                  </button>
                </div>
              </div>
            </div>
            <div style={styles.modalActions}>
              <button
                style={styles.cancelBtn}
                onClick={() => { setShowAddModal(false); setShowEditModal(false); }}
              >
                Bekor
              </button>
              <button
                style={styles.saveBtn}
                disabled={saving || !formData.username.trim() || (showAddModal && !formData.password.trim())}
                onClick={showAddModal ? handleAddUser : handleEditUser}
              >
                {saving ? "Saqlanmoqda..." : "Saqlash"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {showDeleteConfirm && (
        <div style={styles.overlay} onClick={() => setShowDeleteConfirm(false)}>
          <div style={styles.confirmModal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.confirmIcon}>🗑️</div>
            <h3 style={styles.confirmTitle}>O'chirishni tasdiqlang</h3>
            <p style={styles.confirmText}>
              <strong>{selectedUser?.username}</strong> foydalanuvchisini o'chirishni tasdiqlaysizmi?
            </p>
            <div style={styles.confirmActions}>
              <button style={styles.cancelBtn} onClick={() => setShowDeleteConfirm(false)}>
                Bekor
              </button>
              <button
                style={styles.confirmDeleteBtn}
                disabled={deleting}
                onClick={handleDeleteUser}
              >
                {deleting ? "O'chirilmoqda..." : "Ha, o'chirish"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  wrapper: {
    display: "flex",
    flexDirection: "column",
    gap: "22px",
    fontFamily: "'Inter', sans-serif",
  },
  pageHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  pageTitle: {
    fontSize: "24px",
    fontWeight: "800",
    color: "#1a1a2e",
    margin: 0,
  },
  pageSubtitle: {
    fontSize: "13px",
    color: "#888",
    margin: "4px 0 0",
  },
  searchBox: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    background: "var(--shop-input-bg)",
    border: "1.5px solid var(--shop-input-border)",
    borderRadius: "14px",
    padding: "10px 16px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.03)",
    transition: "all 0.2s",
  },
  searchIcon: {
    color: "var(--shop-accent)",
    fontSize: "20px",
    flexShrink: 0,
    opacity: 0.7,
  },
  searchInput: {
    border: "none",
    outline: "none",
    background: "transparent",
    fontSize: "14px",
    color: "var(--shop-input-text)",
    width: "100%",
    fontWeight: "500",
  },
  loadingBox: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    height: "300px",
  },
  spinner: {
    width: "36px",
    height: "36px",
    border: "4px solid rgba(0,210,255,0.2)",
    borderTop: "4px solid #00d2ff",
    borderRadius: "50%",
    animation: "spin 0.8s linear infinite",
  },
  emptyBox: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    height: "200px",
    background: "var(--shop-card-bg)",
    borderRadius: "16px",
    border: "1px dashed var(--shop-divider)",
    color: "var(--shop-text-muted)",
  },
  tableCard: {
    background: "var(--shop-card-bg)",
    borderRadius: "20px",
    padding: "20px",
    boxShadow: "var(--shop-card-shadow)",
    border: "1px solid var(--shop-card-border)",
    backdropFilter: "blur(8px)",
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
    borderBottom: "1px solid var(--shop-divider)",
    transition: "background 0.15s",
    "&:hover": {
      background: "var(--shop-nav-active-bg)",
    },
  },
  td: {
    padding: "14px 16px",
    verticalAlign: "middle",
  },
  userId: {
    color: "#888",
    fontSize: "13px",
    fontWeight: "500",
  },
  userCell: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  avatar: {
    width: "32px",
    height: "32px",
    borderRadius: "50%",
    background: "linear-gradient(45deg, #00d2ff, #3a7bd5)",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "14px",
    fontWeight: "700",
  },
  userName: {
    fontWeight: "600",
    color: "#1a1a2e",
    fontSize: "14px",
  },
  deleteBtn: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    background: "rgba(239, 68, 68, 0.08)",
    color: "#ef4444",
    border: "none",
    padding: "8px 14px",
    borderRadius: "8px",
    fontSize: "12px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "background 0.2s",
    "&:disabled": {
      opacity: 0.5,
      cursor: "not-allowed",
    },
  },
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.5)",
    backdropFilter: "blur(4px)",
    zIndex: 1000,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
  },
  confirmModal: {
    background: "var(--shop-card-bg)",
    borderRadius: "20px",
    padding: "36px 30px",
    width: "100%",
    maxWidth: "420px",
    textAlign: "center",
    boxShadow: "var(--shop-card-shadow)",
    border: "1px solid var(--shop-card-border)",
    color: "var(--shop-text)",
    backdropFilter: "blur(12px)",
  },
  confirmIcon: {
    fontSize: "48px",
    marginBottom: "16px",
  },
  confirmTitle: {
    fontSize: "20px",
    fontWeight: "700",
    color: "#1a1a2e",
    margin: "0 0 10px",
  },
  confirmText: {
    color: "#666",
    fontSize: "14px",
    lineHeight: 1.6,
    margin: "0 0 24px",
  },
  confirmActions: {
    display: "flex",
    gap: "10px",
    justifyContent: "center",
  },
  cancelBtn: {
    padding: "10px 20px",
    borderRadius: "10px",
    border: "1.5px solid var(--shop-input-border)",
    background: "var(--shop-card-bg)",
    color: "var(--shop-text)",
    fontWeight: "600",
    fontSize: "14px",
    cursor: "pointer",
  },
  confirmDeleteBtn: {
    padding: "10px 24px",
    borderRadius: "10px",
    border: "none",
    background: "linear-gradient(135deg, #ef4444, #dc2626)",
    color: "#fff",
    fontWeight: "700",
    fontSize: "14px",
    cursor: "pointer",
    boxShadow: "0 4px 12px rgba(239,68,68,0.3)",
  },
  addBtn: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    background: "linear-gradient(135deg, #00d2ff, #3a7bd5)",
    color: "#fff",
    border: "none",
    padding: "10px 20px",
    borderRadius: "12px",
    fontWeight: "700",
    fontSize: "14px",
    cursor: "pointer",
    boxShadow: "0 4px 15px rgba(0,210,255,0.3)",
  },
  editBtn: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "rgba(14, 165, 233, 0.08)",
    color: "#0ea5e9",
    border: "none",
    width: "34px",
    height: "34px",
    borderRadius: "10px",
    fontSize: "18px",
    cursor: "pointer",
    transition: "all 0.2s",
  },
  roleBadge: {
    padding: "4px 10px",
    borderRadius: "6px",
    fontSize: "11px",
    fontWeight: "700",
    border: "1px solid",
    display: "inline-block",
  },
  modal: {
    background: "var(--shop-card-bg)",
    borderRadius: "24px",
    padding: "30px",
    width: "100%",
    maxWidth: "480px",
    boxShadow: "var(--shop-card-shadow)",
    border: "1px solid var(--shop-card-border)",
    backdropFilter: "blur(20px)",
    color: "var(--shop-text)",
  },
  modalHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "20px",
  },
  modalTitle: {
    fontSize: "20px",
    fontWeight: "800",
    color: "var(--shop-text)",
    margin: 0,
  },
  closeBtn: {
    background: "#f3f4f6",
    border: "none",
    width: "36px",
    height: "36px",
    borderRadius: "50%",
    color: "#6b7280",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "20px",
  },
  modalBody: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  formGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  label: {
    fontSize: "12px",
    fontWeight: "700",
    color: "#4b5563",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  inputWrap: {
    position: "relative",
    display: "flex",
    alignItems: "center",
  },
  inputIcon: {
    position: "absolute",
    left: "12px",
    fontSize: "20px",
    color: "#9ca3af",
  },
  input: {
    width: "100%",
    padding: "12px 14px",
    paddingLeft: "40px",
    borderRadius: "12px",
    border: "1.5px solid var(--shop-input-border)",
    background: "var(--shop-input-bg)",
    color: "var(--shop-input-text)",
    fontSize: "14px",
    outline: "none",
    transition: "all 0.2s",
    "&:focus": {
      borderColor: "var(--shop-accent)",
      boxShadow: "0 0 0 3px rgba(0, 210, 255, 0.1)",
    }
  },
  modalActions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "12px",
    marginTop: "24px",
    paddingTop: "20px",
    borderTop: "1px solid #f3f4f6",
  },
  saveBtn: {
    padding: "10px 24px",
    borderRadius: "12px",
    background: "linear-gradient(135deg, #0ea5e9, #2563eb)",
    color: "#fff",
    border: "none",
    fontWeight: "700",
    fontSize: "14px",
    cursor: "pointer",
    boxShadow: "0 4px 12px rgba(37, 99, 235, 0.2)",
    "&:disabled": {
      opacity: 0.6,
      cursor: "not-allowed",
    }
  },
  eyeBtn: {
    position: "absolute",
    right: "12px",
    background: "none",
    border: "none",
    color: "#9ca3af",
    fontSize: "20px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 0,
    outline: "none",
  },
};

export default UserManagement;
