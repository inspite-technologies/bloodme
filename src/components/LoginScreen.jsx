import { useState } from "react";
import { AlertCircle, LogIn, Eye, EyeOff } from "lucide-react";
import { login } from "../services/adminAPI";

export default function BloodDonationLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [touched, setTouched] = useState({ email: false, password: false });

  const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const emailError = touched.email && email && !isValidEmail(email);

  // ❌ Password error removed completely
  const passwordError = false;

  const handleLogin = async (e) => {
    if (e) e.preventDefault();
    setError("");
    setSuccess(false);

    setTouched({ email: true, password: true });

    // ✅ Only check email format + non-empty password
    const isFormValid =
      email.trim() &&
      password.trim() &&     // no length check
      isValidEmail(email);

    if (!isFormValid) {
      setError("Please correct the validation errors above.");
      return;
    }

    setLoading(true);

    try {
      const response = await login({ email, password });

      const token = response?.token;
      const user = response?.data || response?.user;

      if (!token) {
        throw new Error("Invalid API response: token missing");
      }

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      setSuccess(true);

      setTimeout(() => {
        window.location.href = "/admin/dashboard";
      }, 1200);

    } catch (err) {
      console.error("Login error:", err);
      setError(err?.response?.data?.msg || err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    const isFormValid =
      email.trim() &&
      password.trim() &&    // no length check
      isValidEmail(email);

    if (e.key === "Enter" && isFormValid && !loading) {
      handleLogin();
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-2xl">

        <div className="mb-10 text-center">
          <div className="mb-8 flex flex-col items-center">
            <h1 className="text-3xl font-extrabold text-gray-600 tracking-tight mb-2">
              BloodMe
            </h1>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
              Admin Portal
            </span>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Welcome back
          </h2>
          <p className="text-gray-600">Please sign in to continue</p>
        </div>

        <form onSubmit={handleLogin}>
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex gap-3 text-left">
              <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={18} />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg text-left">
              <p className="text-sm text-green-700 font-medium">
                ✓ Login successful! Redirecting...
              </p>
            </div>
          )}

          {/* Email */}
          <div className="mb-5">
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => setTouched((p) => ({ ...p, email: true }))}
              onKeyPress={handleKeyPress}
              disabled={loading}
              className={`w-full px-4 py-3 border rounded-lg text-gray-900 placeholder-gray-400 
                focus:outline-none focus:ring-2 focus:ring-red-500 transition-all
                ${emailError ? "border-red-500" : "border-gray-200"}`}
              placeholder="admin@bloodbank.com"
            />
            {emailError && (
              <p className="mt-2 text-sm text-red-600">
                Please enter a valid email address
              </p>
            )}
          </div>

          {/* Password */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onBlur={() => setTouched((p) => ({ ...p, password: true }))}
                onKeyPress={handleKeyPress}
                disabled={loading}
                className="w-full px-4 py-3 pr-12 border rounded-lg text-gray-900 placeholder-gray-400 
                  focus:outline-none focus:ring-2 focus:ring-red-500 transition-all border-gray-200"
                placeholder="Enter your password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                disabled={loading}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Login Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3.5 rounded-lg
              transition-colors disabled:bg-gray-300 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Signing in...
              </>
            ) : (
              <>
                <LogIn size={20} />
                Sign In
              </>
            )}
          </button>

          <p className="text-center text-xs text-gray-500 mt-8">
            Secure access for authorized personnel only
          </p>
        </form>
      </div>
    </div>
  );
}
