import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const Login = () => {
  const [empId, setEmpId] = useState("");
  const [email, setEmail] = useState("");
  const [managerId, setManagerId] = useState("");
  const [userType, setUserType] = useState("employee");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(""); // Clear previous error messages

    try {
      if (userType === "manager") {
        const response = await axios.post("http://localhost:8080/employee/login", {
          empId: managerId,
          email: "", // Empty email for managers
        });

        const manager = response.data;

        if (manager && manager.job.toLowerCase() === "manager") {
          navigate(`/manager-dashboard/${manager.empId}`);
        } else {
          setError("Invalid Manager ID. Please try again.");
        }
      } else {
        const response = await axios.post("http://localhost:8080/employee/login", {
          empId,
          email,
        });

        const employee = response.data;

        if (employee && employee.job.toLowerCase() === "manager") {
          navigate(`/manager-dashboard/${employee.empId}`);
        } else if (employee) {
          navigate(`/employee-dashboard/${employee.empId}`);
        } else {
          setError("Invalid credentials. Please try again.");
        }
      }
    } catch (err) {
      console.error(err);
      setError("An error occurred. Please try again.");
    }
  };

  return (
    <div
      className="login-container"
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        background: "linear-gradient(135deg, #FF6F61, #FFC107)", // Gradient background
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div
        style={{
          backgroundColor: "#fff",
          padding: "30px 40px",
          borderRadius: "15px",
          boxShadow: "0 10px 20px rgba(0, 0, 0, 0.1)",
          width: "100%",
          maxWidth: "420px",
        }}
      >
        <h2
          style={{
            textAlign: "center",
            marginBottom: "20px",
            color: "#FF6F61",
            fontSize: "26px",
            fontWeight: "bold",
          }}
        >
          Login
        </h2>
        <form onSubmit={handleLogin}>
          <div
            style={{
              marginBottom: "15px",
              display: "flex",
              justifyContent: "space-around",
              alignItems: "center",
            }}
          >
            <label
              style={{
                fontSize: "16px",
                fontWeight: "500",
                marginBottom: "8px",
                color: "#333",
              }}
            >
              User Type:
            </label>
            <div>
              <input
                type="radio"
                id="employee"
                name="userType"
                value="employee"
                checked={userType === "employee"}
                onChange={() => setUserType("employee")}
                style={{ marginRight: "5px", accentColor: "#FF6F61" }}
              />
              <label htmlFor="employee" style={{ marginRight: "15px" }}>
                Employee
              </label>
              <input
                type="radio"
                id="manager"
                name="userType"
                value="manager"
                checked={userType === "manager"}
                onChange={() => setUserType("manager")}
                style={{ marginRight: "5px", accentColor: "#FF6F61" }}
              />
              <label htmlFor="manager">Manager</label>
            </div>
          </div>

          {userType === "employee" && (
            <>
              <div style={{ marginBottom: "15px" }}>
                <label
                  style={{
                    display: "block",
                    fontSize: "16px",
                    fontWeight: "500",
                    marginBottom: "8px",
                    color: "#333",
                  }}
                >
                  Emp ID:
                </label>
                <input
                  type="text"
                  value={empId}
                  onChange={(e) => setEmpId(e.target.value)}
                  required
                  style={{
                    width: "100%",
                    padding: "10px",
                    fontSize: "16px",
                    borderRadius: "8px",
                    border: "2px solid #FF6F61",
                    outline: "none",
                    transition: "border 0.3s ease",
                  }}
                />
              </div>
              <div style={{ marginBottom: "15px" }}>
                <label
                  style={{
                    display: "block",
                    fontSize: "16px",
                    fontWeight: "500",
                    marginBottom: "8px",
                    color: "#333",
                  }}
                >
                  Email:
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  style={{
                    width: "100%",
                    padding: "10px",
                    fontSize: "16px",
                    borderRadius: "8px",
                    border: "2px solid #FF6F61",
                    outline: "none",
                    transition: "border 0.3s ease",
                  }}
                />
              </div>
            </>
          )}

          {userType === "manager" && (
            <div style={{ marginBottom: "15px" }}>
              <label
                style={{
                  display: "block",
                  fontSize: "16px",
                  fontWeight: "500",
                  marginBottom: "8px",
                  color: "#333",
                }}
              >
                Manager ID:
              </label>
              <input
                type="text"
                value={managerId}
                onChange={(e) => setManagerId(e.target.value)}
                required
                style={{
                  width: "100%",
                  padding: "10px",
                  fontSize: "16px",
                  borderRadius: "8px",
                  border: "2px solid #FF6F61",
                  outline: "none",
                  transition: "border 0.3s ease",
                }}
              />
            </div>
          )}

          {error && (
            <p
              style={{
                color: "#D32F2F",
                textAlign: "center",
                marginBottom: "15px",
                fontWeight: "600",
              }}
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            style={{
              width: "100%",
              padding: "12px",
              fontSize: "18px",
              backgroundColor: "#FF6F61",
              color: "#fff",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              transition: "background-color 0.3s ease",
            }}
            onMouseEnter={(e) => (e.target.style.backgroundColor = "#FF3D32")}
            onMouseLeave={(e) => (e.target.style.backgroundColor = "#FF6F61")}
          >
            Login
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
