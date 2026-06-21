import React, { useState } from 'react';

const SignIn = ({ onLogin, onRegister, demoUsers }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    usernameOrEmail: "",
    password: "",
    username: "",
    email: "",
    name: "",
    confirmPassword: ""
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showCredentials, setShowCredentials] = useState(false);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      let result;
      if (isLogin) {
        result = await onLogin(formData.usernameOrEmail, formData.password);
      } else {
        if (formData.password !== formData.confirmPassword) {
          setError("Passwords don't match");
          setLoading(false);
          return;
        }
        result = await onRegister({
          username: formData.username,
          email: formData.email,
          password: formData.password,
          name: formData.name
        });
      }

      if (!result.success) {
        setError(result.error);
      }
    } catch (error) {
      setError(error.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (demoUser) => {
    setError("");
    setLoading(true);
    try {
      const result = await onLogin(demoUser.username, demoUser.password);
      if (!result.success) {
        setError(result.error);
      }
    } catch (error) {
      setError(error.message || "Demo login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: "var(--bg-slate)",
    }}>
      <div className="card" style={{
        width: "100%",
        maxWidth: "420px",
        padding: "40px",
        borderRadius: "16px"
      }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <div style={{
            width: "56px",
            height: "56px",
            backgroundColor: "var(--primary-indigo)",
            borderRadius: "12px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#1e293b",
            fontWeight: "bold",
            fontSize: "28px",
            margin: "0 auto 16px auto",
            boxShadow: "var(--shadow-indigo)"
          }}>
            P
          </div>
          <h1 style={{
            color: "var(--text-primary)",
            fontSize: "1.75rem",
            margin: "0 0 8px 0",
            fontWeight: "bold"
          }}>
            Welcome to PathFlow
          </h1>
          <p style={{ color: "var(--text-secondary)", margin: 0 }}>
            AI-Powered Learning Path Generator
          </p>
        </div>

        {/* Mode Toggle */}
        <div style={{
          display: "flex",
          backgroundColor: "var(--bg-slate)",
          padding: "4px",
          borderRadius: "10px",
          marginBottom: "24px"
        }}>
          <button
            type="button"
            onClick={() => { setIsLogin(true); setError(""); }}
            style={{
              flex: 1,
              padding: "10px",
              backgroundColor: isLogin ? "var(--bg-white)" : "transparent",
              color: isLogin ? "var(--text-primary)" : "var(--text-secondary)",
              border: "none",
              borderRadius: "8px",
              fontWeight: "600",
              cursor: "pointer",
              boxShadow: isLogin ? "var(--shadow-sm)" : "none",
              transition: "all 0.2s ease"
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setIsLogin(false); setError(""); }}
            style={{
              flex: 1,
              padding: "10px",
              backgroundColor: !isLogin ? "var(--bg-white)" : "transparent",
              color: !isLogin ? "var(--text-primary)" : "var(--text-secondary)",
              border: "none",
              borderRadius: "8px",
              fontWeight: "600",
              cursor: "pointer",
              boxShadow: !isLogin ? "var(--shadow-sm)" : "none",
              transition: "all 0.2s ease"
            }}
          >
            Sign Up
          </button>
        </div>

        {/* Authentication Form */}
        <form onSubmit={handleSubmit} style={{ marginBottom: "24px" }}>
          {isLogin ? (
            <>
              <div style={{ marginBottom: "16px" }}>
                <label style={{ display: "block", fontSize: "0.875rem", fontWeight: "600", marginBottom: "8px", color: "var(--text-primary)" }}>
                  Email or Username
                </label>
                <input
                  type="text"
                  name="usernameOrEmail"
                  className="input-field"
                  value={formData.usernameOrEmail}
                  onChange={handleInputChange}
                  placeholder="Enter your email"
                  required
                  disabled={loading}
                />
              </div>

              <div style={{ marginBottom: "24px" }}>
                <label style={{ display: "block", fontSize: "0.875rem", fontWeight: "600", marginBottom: "8px", color: "var(--text-primary)" }}>
                  Password
                </label>
                <input
                  type="password"
                  name="password"
                  className="input-field"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="••••••••"
                  required
                  disabled={loading}
                />
              </div>
            </>
          ) : (
            <>
              <div style={{ marginBottom: "16px" }}>
                <label style={{ display: "block", fontSize: "0.875rem", fontWeight: "600", marginBottom: "8px", color: "var(--text-primary)" }}>Full Name</label>
                <input type="text" name="name" className="input-field" value={formData.name} onChange={handleInputChange} required disabled={loading} placeholder="John Doe" />
              </div>
              <div style={{ marginBottom: "16px" }}>
                <label style={{ display: "block", fontSize: "0.875rem", fontWeight: "600", marginBottom: "8px", color: "var(--text-primary)" }}>Username</label>
                <input type="text" name="username" className="input-field" value={formData.username} onChange={handleInputChange} required disabled={loading} placeholder="johndoe" />
              </div>
              <div style={{ marginBottom: "16px" }}>
                <label style={{ display: "block", fontSize: "0.875rem", fontWeight: "600", marginBottom: "8px", color: "var(--text-primary)" }}>Email</label>
                <input type="email" name="email" className="input-field" value={formData.email} onChange={handleInputChange} required disabled={loading} placeholder="john@example.com" />
              </div>
              <div style={{ marginBottom: "16px" }}>
                <label style={{ display: "block", fontSize: "0.875rem", fontWeight: "600", marginBottom: "8px", color: "var(--text-primary)" }}>Password</label>
                <input type="password" name="password" className="input-field" value={formData.password} onChange={handleInputChange} required disabled={loading} placeholder="Create a password" />
              </div>
              <div style={{ marginBottom: "24px" }}>
                <label style={{ display: "block", fontSize: "0.875rem", fontWeight: "600", marginBottom: "8px", color: "var(--text-primary)" }}>Confirm Password</label>
                <input type="password" name="confirmPassword" className="input-field" value={formData.confirmPassword} onChange={handleInputChange} required disabled={loading} placeholder="Confirm your password" />
              </div>
            </>
          )}

          {error && (
            <div style={{
              backgroundColor: "#fef2f2",
              color: "var(--danger-red)",
              padding: "12px",
              borderRadius: "8px",
              marginBottom: "24px",
              border: "1px solid #fecaca",
              fontSize: "0.875rem"
            }}>
              ⚠️ {error}
            </div>
          )}

          <button
            type="submit"
            className="btn-primary"
            disabled={loading}
            style={{ width: "100%", padding: "12px", fontSize: "1rem" }}
          >
            {loading ? "Please wait..." : isLogin ? "Sign In" : "Create Account"}
          </button>
        </form>

        {/* Demo Credentials Toggle */}
        {isLogin && (
          <div style={{ borderTop: "1px solid var(--border-light)", paddingTop: "24px" }}>
            <div style={{ textAlign: "center", marginBottom: "16px" }}>
              <button
                type="button"
                onClick={() => setShowCredentials(!showCredentials)}
                style={{
                  background: "none",
                  border: "none",
                  color: "var(--primary-indigo)",
                  fontWeight: "600",
                  cursor: "pointer",
                  fontSize: "0.875rem"
                }}
              >
                {showCredentials ? "Hide Demo Accounts" : "View Demo Accounts"}
              </button>
            </div>

            {showCredentials && (
              <div style={{
                backgroundColor: "var(--bg-slate)",
                padding: "16px",
                borderRadius: "8px",
                border: "1px solid var(--border-light)"
              }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  {demoUsers.map((user, index) => (
                    <div
                      key={index}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "12px",
                        backgroundColor: "var(--bg-white)",
                        borderRadius: "6px",
                        border: "1px solid var(--border-light)"
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: "600", fontSize: "0.875rem" }}>{user.username}</div>
                        <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>{user.password}</div>
                      </div>
                      <button
                        onClick={() => handleDemoLogin(user)}
                        disabled={loading}
                        style={{
                          padding: "6px 12px",
                          backgroundColor: "var(--bg-slate)",
                          color: "var(--text-primary)",
                          border: "1px solid var(--border-light)",
                          borderRadius: "4px",
                          cursor: loading ? "not-allowed" : "pointer",
                          fontSize: "0.75rem",
                          fontWeight: "600"
                        }}
                      >
                        Use
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default SignIn;
