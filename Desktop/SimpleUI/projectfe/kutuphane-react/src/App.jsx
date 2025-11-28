import { useState, useEffect } from 'react'
import Swal from 'sweetalert2'
import './App.css'
import 'bootstrap/dist/css/bootstrap.min.css'
// DÜZELTME 1: Bootstrap Modal'ı direkt import ediyoruz
import { Modal } from 'bootstrap'

function App() {
  const [kitaplar, setKitaplar] = useState([]);
  const [yukleniyor, setYukleniyor] = useState(true);
  
  const [form, setForm] = useState({
    id: "",
    ad: "",
    yazar: "",
    sayfaSayisi: ""
  });

  // !!! PORTU KONTROL ET !!!
  const API_URL = "https://localhost:7148/api/Kitaplar"; 

  useEffect(() => {
    listele();
  }, []);

  const listele = async () => {
    try {
      const res = await fetch(API_URL);
      const data = await res.json();
      setKitaplar(data);
      setYukleniyor(false);
    } catch (error) {
      console.error(error);
      setYukleniyor(false);
    }
  };

  const kaydet = async () => {
    if (!form.ad || !form.yazar || !form.sayfaSayisi) {
      Swal.fire("Eksik Bilgi", "Lütfen tüm alanları doldurunuz.", "warning");
      return;
    }

    const yeniKitap = {
      Ad: form.ad,
      Yazar: form.yazar,
      SayfaSayisi: parseInt(form.sayfaSayisi)
    };

    try {
      let response;
      if (form.id) {
        response = await fetch(`${API_URL}/${form.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(yeniKitap)
        });
      } else {
        response = await fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(yeniKitap)
        });
      }

      if (response.ok) {
        Swal.fire("Başarılı", "İşlem tamamlandı!", "success");
        listele();
        modalKapat(); // Modalı kapat
      } else {
        const errorData = await response.json();
        Swal.fire("Hata", errorData.Hata || "Bir sorun oluştu", "error");
      }
    } catch (error) {
      Swal.fire("Hata", "Sunucuya bağlanılamadı", "error");
    }
  };

  const sil = async (id) => {
    const onay = await Swal.fire({
      title: 'Emin misin?',
      text: "Bu kitap kalıcı olarak silinecek!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Evet, Sil',
      cancelButtonText: 'İptal'
    });

    if (onay.isConfirmed) {
      try {
        const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
        if (res.ok) {
          Swal.fire('Silindi!', 'Kitap silindi.', 'success');
          listele();
        }
      } catch (error) {
        Swal.fire('Hata', 'Sunucu hatası', 'error');
      }
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // --- DÜZELTME 2: MODAL AÇMA KODU GÜNCELLENDİ ---
  const modalAc = () => {
    setForm({ id: "", ad: "", yazar: "", sayfaSayisi: "" });
    
    // window.bootstrap yerine direkt import ettiğimiz Modal'ı kullanıyoruz
    const element = document.getElementById('kitapModal');
    const modal = Modal.getOrCreateInstance(element); // Varsa getir, yoksa oluştur
    modal.show();
  };

  const duzenle = (kitap) => {
    setForm({
      id: kitap.id || kitap.Id,
      ad: kitap.ad || kitap.Ad,
      yazar: kitap.yazar || kitap.Yazar,
      sayfaSayisi: kitap.sayfaSayisi || kitap.SayfaSayisi
    });
    
    // window.bootstrap yerine direkt import ettiğimiz Modal'ı kullanıyoruz
    const element = document.getElementById('kitapModal');
    const modal = Modal.getOrCreateInstance(element);
    modal.show();
  };

  const modalKapat = () => {
    // window.bootstrap yerine direkt import ettiğimiz Modal'ı kullanıyoruz
    const element = document.getElementById('kitapModal');
    const modal = Modal.getInstance(element); // Açık olanı bul
    if (modal) modal.hide();
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      
      {/* NAVBAR */}
      <nav className="navbar navbar-dark navbar-custom py-3">
        <div className="container">
          <span className="navbar-brand fw-bold fs-4">SLMCNMBNAMCNM</span>
          <button className="btn btn-light text-primary fw-bold shadow-sm" onClick={modalAc}>
            + Yeni Kitap
          </button>
        </div>
      </nav>

      {/* İÇERİK */}
      <div className="container-fluid mt-5 flex-grow-1 px-4">
        <h2 className="text-center mb-4 text-secondary fw-light">Kitap Koleksiyonu</h2>

        {yukleniyor && (
          <div className="text-center my-5">
            <div className="spinner-border text-primary" role="status"></div>
          </div>
        )}

        <div className="row g-4 justify-content-center">
          {kitaplar.map((kitap) => (
            <div className="col-md-4 col-sm-6" key={kitap.id || kitap.Id}>
              <div className="card kitap-card h-100 shadow-sm">
                <div className="card-header-custom">
                  📖 {kitap.ad || kitap.Ad}
                </div>
                <div className="card-body">
                  <p className="card-text text-muted mb-2">
                    ✍️ Yazar: <strong className="text-dark">{kitap.yazar || kitap.Yazar}</strong>
                  </p>
                  <p className="card-text text-muted">
                    📄 Sayfa: <strong className="text-dark">{kitap.sayfaSayisi || kitap.SayfaSayisi}</strong>
                  </p>
                </div>
                <div className="card-footer bg-white border-0 d-flex justify-content-end pb-3">
                  <button className="action-btn btn-edit" onClick={() => duzenle(kitap)}>✏️</button>
                  <button className="action-btn btn-delete" onClick={() => sil(kitap.id || kitap.Id)}>🗑️</button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {!yukleniyor && kitaplar.length === 0 && (
          <div className="alert alert-light text-center shadow-sm">Henüz kütüphanede kitap yok.</div>
        )}
      </div>

      {/* FOOTER */}
      <footer className="footer-custom py-4 mt-5">
        <div className="container text-center">
          <div className="row">
            <div className="col-md-6 text-md-start mb-3 mb-md-0">
              <h5 className="fw-bold mb-1">React & .NET Core</h5>
              <small className="text-white-50">Modern Web Mimarisi ile geliştirilmiştir.</small>
            </div>
            <div className="col-md-6 text-md-end">
              <span className="footer-link">Anasayfa</span>
              <span className="footer-link">Hakkında</span>
              <span className="footer-link">İletişim</span>
            </div>
          </div>
          <hr className="border-secondary my-3" />
          <p className="mb-0 text-white-50 small">
            &copy; 2025  | Designed by <strong></strong>
          </p>
        </div>
      </footer>

      {/* MODAL */}
      <div className="modal fade" id="kitapModal" tabIndex="-1">
        <div className="modal-dialog">
          <div className="modal-content">
            <div className="modal-header bg-primary text-white">
              <h5 className="modal-title">{form.id ? "Kitabı Düzenle" : "Yeni Kitap Ekle"}</h5>
              <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
            <div className="modal-body">
              <div className="mb-3">
                <label className="form-label">Kitap Adı</label>
                <input type="text" className="form-control" name="ad" value={form.ad} onChange={handleChange} />
              </div>
              <div className="mb-3">
                <label className="form-label">Yazar Adı</label>
                <input type="text" className="form-control" name="yazar" value={form.yazar} onChange={handleChange} />
              </div>
              <div className="mb-3">
                <label className="form-label">Sayfa Sayısı</label>
                <input type="number" className="form-control" name="sayfaSayisi" value={form.sayfaSayisi} onChange={handleChange} />
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" data-bs-dismiss="modal">İptal</button>
              <button type="button" className="btn btn-primary" onClick={kaydet}>Kaydet</button>
            </div>
          </div>
        </div>
      </div>

    </div>
  )
}

export default App