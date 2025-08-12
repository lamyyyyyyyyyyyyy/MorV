import React, { useState, useEffect } from "react";
import axios from "axios";

export default function RegisterForm() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    country: "",
    language: "",
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    recoveryPhone: "",
    password: ""
  });

  const [message, setMessage] = useState("");

  useEffect(() => {
    const lang = navigator.language.split("-")[0];
    setFormData((prev) => ({ ...prev, language: lang }));
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCountrySubmit = (e) => {
    e.preventDefault();
    if (formData.country) {
      const countryLangMap = {
        Morocco: "fr",
        France: "fr",
        USA: "en",
        Germany: "de",
        Spain: "es"
      };
      const lang = countryLangMap[formData.country] || "en";
      setFormData((prev) => ({ ...prev, language: lang }));
      setStep(2);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Send formData WITHOUT the role field
      const { recoveryPhone, ...dataToSend } = formData; // exclude recoveryPhone if backend doesn't expect it
      const res = await axios.post("http://localhost:8080/auth/register", dataToSend);
      setMessage("✅ " + res.data.message + ". .");
    } catch (err) {
      const errorMsg = err.response?.data?.error || "Échec de l'enregistrement";
      setMessage("❌ " + errorMsg);
    }
  };

  const inputStyle = {
    width: "100%",
    padding: "12px",
    marginBottom: "12px",
    borderRadius: "6px",
    border: "1px solid #ccc",
    fontSize: "14px"
  };

  const labelStyle = {
    marginBottom: "5px",
    display: "block",
    color: "black",
    fontWeight: "normal"
  };

  const buttonStyle = {
    width: "100%",
    padding: "12px",
    backgroundColor: "#00C0F3",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    fontSize: "15px",
    cursor: "pointer",
    marginTop: "10px"
  };

  return (
    <>
      {step === 1 && (
        <form onSubmit={handleCountrySubmit}>
          <p style={{ color: "black" }}>Veuillez choisir votre pays :</p>

          <label style={labelStyle}>
            Pays <span style={{ color: "red" }}>*</span>
          </label>
          <select
            name="country"
            value={formData.country}
            onChange={handleChange}
            required
            style={inputStyle}
          >
            <option value="">-- Sélectionner un pays --</option>
            <option value="Morocco">Maroc</option>
            <option value="France">France</option>
            <option value="USA">États-Unis</option>
            <option value="Germany">Allemagne</option>
            <option value="Spain">Espagne</option>
          </select>

          <button type="submit" style={buttonStyle}>
            Continuer
          </button>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={handleSubmit}>
          <h2 style={{ color: "black", fontWeight: "normal" }}>Créer un compte</h2>

          <label style={labelStyle}>
            Prénom <span style={{ color: "red" }}>*</span>
          </label>
          <input
            name="firstName"
            placeholder="Prénom"
            value={formData.firstName}
            onChange={handleChange}
            required
            style={inputStyle}
          />

          <label style={labelStyle}>
            Nom <span style={{ color: "red" }}>*</span>
          </label>
          <input
            name="lastName"
            placeholder="Nom"
            value={formData.lastName}
            onChange={handleChange}
            required
            style={inputStyle}
          />

          <label style={labelStyle}>
            Adresse Email <span style={{ color: "red" }}>*</span>
          </label>
          <input
            name="email"
            type="email"
            placeholder="Adresse email"
            value={formData.email}
            onChange={handleChange}
            required={!formData.phone}
            style={inputStyle}
          />

          <label style={labelStyle}>
            Téléphone <span style={{ color: "red" }}>*</span>
          </label>
          <input
            name="phone"
            type="tel"
            placeholder="ex: +212..."
            value={formData.phone}
            onChange={handleChange}
            required={!formData.email}
            style={inputStyle}
          />

          <label style={labelStyle}>Téléphone de récupération (optionnel)</label>
          <input
            name="recoveryPhone"
            type="tel"
            placeholder="Numéro de récupération"
            value={formData.recoveryPhone}
            onChange={handleChange}
            style={inputStyle}
          />

          <label style={labelStyle}>
            Mot de passe <span style={{ color: "red" }}>*</span>
          </label>
          <input
            name="password"
            type="password"
            placeholder="Mot de passe"
            value={formData.password}
            onChange={handleChange}
            required
            style={inputStyle}
          />

          <button type="submit" style={buttonStyle}>
            Créer un compte
          </button>
          {message && <p style={{ marginTop: "10px", color: message.startsWith("✅") ? "green" : "red" }}>{message}</p>}
        </form>
      )}
    </>
  );
}
