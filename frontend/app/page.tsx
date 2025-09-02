"use client";

import { useEffect } from "react";

export default function HomePage() {
  useEffect(() => {
    const initializeApp = () => {
      // Check authentication status
      const user = localStorage.getItem("user");
      const navAuth = document.getElementById("nav-auth");

      if (navAuth) {
        if (user) {
          const userData = JSON.parse(user);
          navAuth.innerHTML = `
            <a href="/my-services" class="nav-link">Shërbimet e Mia</a>
            <a href="/create-service" class="nav-link">Shto Shërbim</a>
            <span class="nav-user">Përshëndetje, ${userData.name}</span>
            <button id="logout-btn" class="btn btn-outline btn-small">Dil</button>
          `;

          // Add logout functionality
          const logoutBtn = document.getElementById("logout-btn");
          if (logoutBtn) {
            logoutBtn.addEventListener("click", () => {
              localStorage.removeItem("user");
              localStorage.removeItem("csrf_token");
              window.location.href = "/";
            });
          }
        } else {
          navAuth.innerHTML = `
            <a href="/login" class="nav-link">Hyr</a>
            <a href="/register" class="nav-link">Regjistrohu</a>
          `;
        }
      }

      // Mobile navigation toggle
      const navToggle = document.getElementById("nav-toggle");
      const navMenu = document.getElementById("nav-menu");

      if (navToggle && navMenu) {
        navToggle.addEventListener("click", () => {
          navMenu.classList.toggle("active");
        });
      }
    };

    initializeApp();
  }, []);

  return (
    <div>
      {/* Navigation */}
      <nav className="navbar">
        <div className="nav-container">
          <div className="nav-brand">
            <a href="/" className="brand-link">
              Shërbime
            </a>
          </div>
          <div className="nav-menu" id="nav-menu">
            <a href="/" className="nav-link">
              Kreu
            </a>
            <a href="/services" className="nav-link">
              Shërbimet
            </a>
            <div className="nav-auth" id="nav-auth">
              {/* Auth links will be populated by JavaScript */}
            </div>
          </div>
          <div className="nav-toggle" id="nav-toggle">
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>
      </nav>

      {/* Flash Messages */}
      <div id="flash-messages"></div>

      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <h1 className="hero-title">
              Gjej dhe Ofro Shërbime të Cilësisë së Lartë
            </h1>
            <p className="hero-subtitle">
              Platforma më e madhe e shërbimeve në Shqipëri. Lidhu me
              profesionistë të verifikuar dhe rrit biznesin tënd.
            </p>
            <div className="hero-actions">
              <a href="/services" className="btn btn-primary btn-large">
                Shfleto Shërbimet
              </a>
              <a href="/register" className="btn btn-outline btn-large">
                Regjistrohu Falas
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features">
        <div className="container">
          <h2 className="section-title">Pse të Zgjedhësh Shërbime?</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">🔍</div>
              <h3>Kërkim i Avancuar</h3>
              <p>
                Filtro shërbimet sipas kategorisë, qytetit dhe çmimit për të
                gjetur atë që kërkon.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">✅</div>
              <h3>Profesionistë të Verifikuar</h3>
              <p>
                Të gjithë ofruesit e shërbimeve janë të verifikuar dhe të
                besueshëm.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">💰</div>
              <h3>Çmime Transparente</h3>
              <p>
                Shiko çmimet e qarta dhe krahasoji para se të marrësh vendimin.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📱</div>
              <h3>Menaxhim i Lehtë</h3>
              <p>
                Menaxho shërbimet e tua dhe komuniko me klientët në një vend.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta">
        <div className="container">
          <div className="cta-content">
            <h2>Gati të Fillosh?</h2>
            <p>
              Bashkohu me mijëra profesionistë që besojnë tek platforma jonë.
            </p>
            <div className="cta-actions">
              <a href="/register" className="btn btn-primary btn-large">
                Krijo Llogari
              </a>
              <a href="/login" className="btn btn-outline btn-large">
                Hyr në Llogari
              </a>
            </div>
          </div>
        </div>
      </section>

      <style jsx global>{`
        /* Modern Albanian Service Marketplace Styles */
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        body {
          font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
          line-height: 1.6;
          color: #2c3e50;
          background-color: #f8fafc;
        }

        .container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 20px;
        }

        /* Navigation */
        .navbar {
          background: #fff;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
          position: fixed;
          top: 0;
          width: 100%;
          z-index: 1000;
        }

        .nav-container {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1rem 2rem;
          max-width: 1200px;
          margin: 0 auto;
        }

        .brand-link {
          font-size: 1.8rem;
          font-weight: bold;
          color: #e74c3c;
          text-decoration: none;
        }

        .nav-menu {
          display: flex;
          align-items: center;
          gap: 2rem;
        }

        .nav-link {
          color: #2c3e50;
          text-decoration: none;
          font-weight: 500;
          transition: color 0.3s;
        }

        .nav-link:hover {
          color: #e74c3c;
        }

        .nav-auth {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .nav-user {
          color: #7f8c8d;
          font-size: 0.9rem;
        }

        .nav-toggle {
          display: none;
          flex-direction: column;
          cursor: pointer;
        }

        .nav-toggle span {
          width: 25px;
          height: 3px;
          background: #2c3e50;
          margin: 3px 0;
          transition: 0.3s;
        }

        /* Buttons */
        .btn {
          display: inline-block;
          padding: 12px 24px;
          border: none;
          border-radius: 8px;
          text-decoration: none;
          font-weight: 600;
          text-align: center;
          cursor: pointer;
          transition: all 0.3s;
          font-size: 1rem;
        }

        .btn-primary {
          background: #e74c3c;
          color: white;
        }

        .btn-primary:hover {
          background: #c0392b;
          transform: translateY(-2px);
        }

        .btn-outline {
          background: transparent;
          color: #e74c3c;
          border: 2px solid #e74c3c;
        }

        .btn-outline:hover {
          background: #e74c3c;
          color: white;
        }

        .btn-large {
          padding: 16px 32px;
          font-size: 1.1rem;
        }

        .btn-small {
          padding: 8px 16px;
          font-size: 0.9rem;
        }

        /* Hero Section */
        .hero {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 120px 0 80px;
          text-align: center;
        }

        .hero-title {
          font-size: 3.5rem;
          font-weight: bold;
          margin-bottom: 1rem;
          line-height: 1.2;
        }

        .hero-subtitle {
          font-size: 1.3rem;
          margin-bottom: 2rem;
          opacity: 0.9;
          max-width: 600px;
          margin-left: auto;
          margin-right: auto;
        }

        .hero-actions {
          display: flex;
          gap: 1rem;
          justify-content: center;
          flex-wrap: wrap;
        }

        /* Features Section */
        .features {
          padding: 80px 0;
          background: white;
        }

        .section-title {
          text-align: center;
          font-size: 2.5rem;
          margin-bottom: 3rem;
          color: #2c3e50;
        }

        .features-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 2rem;
        }

        .feature-card {
          text-align: center;
          padding: 2rem;
          border-radius: 12px;
          background: #f8fafc;
          transition: transform 0.3s;
        }

        .feature-card:hover {
          transform: translateY(-5px);
        }

        .feature-icon {
          font-size: 3rem;
          margin-bottom: 1rem;
        }

        .feature-card h3 {
          font-size: 1.3rem;
          margin-bottom: 1rem;
          color: #2c3e50;
        }

        .feature-card p {
          color: #7f8c8d;
          line-height: 1.6;
        }

        /* CTA Section */
        .cta {
          background: #2c3e50;
          color: white;
          padding: 80px 0;
          text-align: center;
        }

        .cta-content h2 {
          font-size: 2.5rem;
          margin-bottom: 1rem;
        }

        .cta-content p {
          font-size: 1.2rem;
          margin-bottom: 2rem;
          opacity: 0.9;
        }

        .cta-actions {
          display: flex;
          gap: 1rem;
          justify-content: center;
          flex-wrap: wrap;
        }

        /* Flash Messages */
        #flash-messages {
          position: fixed;
          top: 80px;
          right: 20px;
          z-index: 1001;
        }

        .flash-message {
          padding: 1rem 1.5rem;
          margin-bottom: 1rem;
          border-radius: 8px;
          color: white;
          font-weight: 500;
          animation: slideIn 0.3s ease;
        }

        .flash-success {
          background: #27ae60;
        }

        .flash-error {
          background: #e74c3c;
        }

        .flash-info {
          background: #3498db;
        }

        @keyframes slideIn {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }

        /* Responsive Design */
        @media (max-width: 768px) {
          .nav-menu {
            position: fixed;
            left: -100%;
            top: 70px;
            flex-direction: column;
            background-color: white;
            width: 100%;
            text-align: center;
            transition: 0.3s;
            box-shadow: 0 10px 27px rgba(0, 0, 0, 0.05);
            padding: 2rem 0;
          }

          .nav-menu.active {
            left: 0;
          }

          .nav-toggle {
            display: flex;
          }

          .hero-title {
            font-size: 2.5rem;
          }

          .hero-subtitle {
            font-size: 1.1rem;
          }

          .hero-actions {
            flex-direction: column;
            align-items: center;
          }

          .features-grid {
            grid-template-columns: 1fr;
          }

          .cta-actions {
            flex-direction: column;
            align-items: center;
          }
        }
      `}</style>
    </div>
  );
}
