import { useState, useEffect } from "react";
import { api } from "../../api/api";
import { getCarousels, postCarousel, deleteCarousel } from "../../api/CarouselsApi";
import { MdAdd, MdDelete, MdClose, MdSearch, MdCheckCircle } from "react-icons/md";

const CarouselManagement = () => {
  const [slides, setSlides] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedSlide, setSelectedSlide] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [carouselRes, productsRes] = await Promise.all([
        getCarousels(),
        api.get("products")
      ]);
      setSlides(carouselRes);
      setProducts(productsRes.data);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddProductToCarousel = async (product) => {
    if (slides.some(s => s.productId === product.id)) {
      alert("Bu mahsulot allaqachon karuselga qo'shilgan!");
      return;
    }

    setSaving(true);
    try {
      const newSlide = {
        productId: product.id,
        image: product.image,
        title: product.title_uz || product.title,
        price: product.price
      };
      await postCarousel(newSlide);
      setShowAddModal(false);
      fetchData();
    } catch (error) {
      console.error("Error adding slide:", error);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSlide = async () => {
    setSaving(true);
    try {
      await deleteCarousel(selectedSlide.id);
      setShowDeleteConfirm(false);
      setSelectedSlide(null);
      fetchData();
    } catch (error) {
      console.error("Error deleting slide:", error);
    } finally {
      setSaving(false);
    }
  };

  const filteredProducts = products.filter(p =>
    (p.title_uz || p.title || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div style={styles.wrapper}>
      {/* Header */}
      <div style={styles.pageHeader}>
        <div>
          <h1 style={styles.pageTitle}>Karousel Boshqaruvi</h1>
          <p style={styles.pageSubtitle}>{slides.length} ta mahsulot reklama qilinmoqda</p>
        </div>
        <button style={styles.addBtn} onClick={() => setShowAddModal(true)}>
          <MdAdd style={{ fontSize: "20px" }} />
          Mahsulot qo'shish
        </button>
      </div>

      {/* Slides Grid */}
      {loading ? (
        <div style={styles.loadingBox}>
          <div style={styles.spinner}></div>
          <p style={{ color: "#888", marginTop: "12px" }}>Yuklanmoqda...</p>
        </div>
      ) : slides.length === 0 ? (
        <div style={styles.emptyBox}>
          <p style={{ color: "#999", fontSize: "16px" }}>Karouselda mahsulotlar mavjud emas</p>
        </div>
      ) : (
        <div style={styles.grid}>
          {slides.map((slide) => (
            <div key={slide.id} style={styles.card}>
              <div style={styles.cardImgWrap}>
                <img
                  src={slide.image}
                  alt="carousel slide"
                  style={styles.cardImg}
                />
                <div style={styles.cardPrice}>${slide.price}</div>
              </div>
              <div style={styles.cardFooter}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h3 style={styles.cardTitle}>{slide.title}</h3>
                  <span style={styles.slideId}>ID: {slide.productId}</span>
                </div>
                <div style={styles.actions}>
                  <button
                    style={styles.deleteBtn}
                    onClick={() => {
                      setSelectedSlide(slide);
                      setShowDeleteConfirm(true);
                    }}
                  >
                    <MdDelete />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Product Modal */}
      {showAddModal && (
        <div style={styles.overlay} onClick={() => setShowAddModal(false)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>Karuselga mahsulot tanlash</h2>
              <button style={styles.closeBtn} onClick={() => setShowAddModal(false)}>
                <MdClose />
              </button>
            </div>

            <div style={styles.searchBox}>
              <MdSearch style={{ color: "#888", fontSize: "20px" }} />
              <input
                type="text"
                placeholder="Mahsulot nomini qidiring..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={styles.searchInput}
              />
            </div>

            <div style={styles.productList}>
              {filteredProducts.map(product => {
                const isAdded = slides.some(s => s.productId === product.id);
                return (
                  <div key={product.id} style={styles.productItem}>
                    <img src={product.image} alt="" style={styles.productThumb} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={styles.productName}>{product.title_uz || product.title}</p>
                      <p style={styles.productCategory}>{product.category_uz || product.category || 'No Category'}</p>
                    </div>
                    <button
                      onClick={() => !isAdded && handleAddProductToCarousel(product)}
                      disabled={isAdded || saving}
                      style={{
                        ...styles.selectBtn,
                        background: isAdded ? '#f0fdf4' : '#f8f9fc',
                        color: isAdded ? '#10b981' : '#3b82f6',
                        borderColor: isAdded ? '#bcf0da' : '#e8eaed'
                      }}
                    >
                      {isAdded ? <MdCheckCircle /> : <MdAdd />}
                      {isAdded ? "Qo'shilgan" : "Tanlash"}
                    </button>
                  </div>
                )
              })}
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
              Ushbu mahsulotni karouseldan olib tashlamoqchimisiz?
            </p>
            <div style={styles.confirmActions}>
              <button style={styles.cancelBtn} onClick={() => setShowDeleteConfirm(false)}>
                Bekor
              </button>
              <button
                style={styles.confirmDeleteBtn}
                disabled={saving}
                onClick={handleDeleteSlide}
              >
                {saving ? "O'chirilmoqda..." : "Ha, o'chirish"}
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
    flexWrap: "wrap",
    gap: "12px",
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
  addBtn: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    background: "linear-gradient(135deg, #00d2ff, #3a7bd5)",
    color: "#fff",
    border: "none",
    padding: "12px 22px",
    borderRadius: "12px",
    fontWeight: "700",
    fontSize: "14px",
    cursor: "pointer",
    transition: "transform 0.2s",
    boxShadow: "0 4px 16px rgba(0,210,255,0.35)",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
    gap: "20px",
  },
  card: {
    background: "#fff",
    borderRadius: "20px",
    overflow: "hidden",
    boxShadow: "0 4px 20px rgba(0,0,0,0.04)",
    border: "1px solid rgba(0,0,0,0.04)",
    display: "flex",
    flexDirection: "column",
  },
  cardImgWrap: {
    height: "160px",
    position: "relative",
    background: "#f8f9fc",
  },
  cardImg: {
    width: "100%",
    height: "100%",
    objectFit: "contain",
    padding: "10px",
  },
  cardPrice: {
    position: "absolute",
    top: "10px",
    right: "10px",
    background: "#1a1a2e",
    color: "#fff",
    padding: "4px 10px",
    borderRadius: "8px",
    fontSize: "12px",
    fontWeight: "800",
  },
  cardFooter: {
    padding: "16px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "10px",
  },
  cardTitle: {
    fontSize: "14px",
    fontWeight: "700",
    color: "#1a1a2e",
    margin: "0 0 4px 0",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  slideId: {
    fontSize: "10px",
    color: "#888",
    fontWeight: "700",
    textTransform: "uppercase",
  },
  actions: {
    display: "flex",
    gap: "8px",
  },
  deleteBtn: {
    background: "#fff1f1",
    color: "#ef4444",
    border: "1px solid #ffdada",
    width: "36px",
    height: "36px",
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    fontSize: "18px",
    transition: "all 0.2s",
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
    background: "#fff",
    borderRadius: "20px",
    border: "1px dashed #ddd",
  },
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.6)",
    backdropFilter: "blur(6px)",
    zIndex: 1000,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
  },
  modal: {
    background: "#fff",
    borderRadius: "24px",
    padding: "30px",
    width: "100%",
    maxWidth: "550px",
    maxHeight: "80vh",
    display: "flex",
    flexDirection: "column",
    boxShadow: "0 20px 60px rgba(0,0,0,0.25)",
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
    color: "#1a1a2e",
    margin: 0,
  },
  closeBtn: {
    background: "#f0f2f5",
    border: "none",
    width: "36px",
    height: "36px",
    borderRadius: "50%",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "20px",
    color: "#555",
  },
  searchBox: {
    background: "#f8f9fc",
    border: "1.5px solid #e8eaed",
    borderRadius: "14px",
    padding: "0 15px",
    display: "flex",
    alignItems: "center",
    gap: "10px",
    marginBottom: "16px",
  },
  searchInput: {
    flex: 1,
    height: "48px",
    border: "none",
    background: "none",
    outline: "none",
    fontSize: "14px",
    fontWeight: "500",
  },
  productList: {
    flex: 1,
    overflowY: "auto",
    paddingRight: "6px",
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  productItem: {
    padding: "10px",
    borderRadius: "14px",
    border: "1px solid #f1f3f6",
    display: "flex",
    alignItems: "center",
    gap: "12px",
    transition: "background 0.2s",
  },
  productThumb: {
    width: "44px",
    height: "44px",
    borderRadius: "10px",
    objectFit: "contain",
    background: "#fff",
    border: "1px solid #eee",
  },
  productName: {
    fontSize: "13px",
    fontWeight: "700",
    margin: 0,
    color: "#1a1a2e",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  productCategory: {
    fontSize: "10px",
    fontWeight: "600",
    color: "#999",
    margin: 0,
    textTransform: "uppercase",
  },
  selectBtn: {
    padding: "8px 14px",
    borderRadius: "10px",
    border: "1.5px solid",
    fontSize: "12px",
    fontWeight: "800",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "6px",
    transition: "all 0.2s",
  },
  confirmModal: {
    background: "#fff",
    borderRadius: "24px",
    padding: "36px 30px",
    width: "100%",
    maxWidth: "400px",
    textAlign: "center",
  },
  confirmIcon: {
    fontSize: "48px",
    marginBottom: "16px",
  },
  confirmTitle: {
    fontSize: "20px",
    fontWeight: "800",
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
  confirmDeleteBtn: {
    padding: "12px 24px",
    borderRadius: "12px",
    border: "none",
    background: "linear-gradient(135deg, #ef4444, #dc2626)",
    color: "#fff",
    fontWeight: "700",
    fontSize: "14px",
    cursor: "pointer",
    boxShadow: "0 4px 12px rgba(239,68,68,0.3)",
  },
  cancelBtn: {
    padding: "12px 24px",
    borderRadius: "12px",
    border: "1.5px solid #e8eaed",
    background: "#fff",
    color: "#555",
    fontWeight: "600",
    fontSize: "14px",
    cursor: "pointer",
  },
};

export default CarouselManagement;
