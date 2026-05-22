import {useState} from "react";
import {useNavigate} from "react-router-dom";
import {useAuth} from "../../context/AuthContext";
import {Mail, Lock, Zap, ArrowRight} from "lucide-react";

export default function Login() {
  const {login} = useAuth();
  const navigate = useNavigate();

  const users = {
    "amara.okafor@gmail.com": {
      role: "student",
      name: "Amara Okafor",
      password: "123",
    },
    "emeka.nwosu@gmail.com": {
      role: "advisor",
      name: "Dr. Emeka Nwosu",
      password: "1234",
    },
  };
  const handleLogin = (e) => {
    e.preventDefault();
    const user = users[form.email.toLowerCase()];

    if (!user) {
      console.log("User not found");
      return;
    }
    const password = user.password === form.password;

    if (!password) {
      console.log("password incorrect");
      return;
    }
    login(user.role, user.name);
    navigate(`/${user.role}/dashboard`);
  };

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="min-h-screen bg-bg-primary bg-grid-pattern flex items-center justify-center px-4">
      {/* Glow effect */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-accent-blue/5 rounded-full blur-[100px]" />
      </div>

      <div className="w-full max-w-md relative">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-accent-blue mb-4 shadow-lg shadow-accent-blue/30">
            <Zap size={24} className="text-white" />
          </div>
          <h1 className="font-display font-bold text-3xl text-text-primary tracking-tight">
            AcadEx
          </h1>
          <p className="text-text-secondary font-body text-sm mt-2">
            Academic Intelligence Platform
          </p>
        </div>

        {/* Card */}
        <div className="card p-8">
          <p className="text-text-secondary text-sm font-body mb-6 text-center">
            Sign in to your account
          </p>

          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            {/* Email */}
            <div>
              <label className="text-text-secondary text-xs font-body">
                Email
              </label>

              <div className="flex items-center gap-3 mt-1 p-3 rounded-xl border border-bg-border bg-bg-elevated focus-within:border-accent-blue">
                <Mail size={18} className="text-text-muted" />

                <input
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  className="bg-transparent outline-none w-full text-sm text-text-primary placeholder:text-text-muted autofill:bg-transparent"
                  value={form.email}
                  onChange={handleChange}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="text-text-secondary text-xs font-body">
                Password
              </label>

              <div className="flex items-center gap-3 mt-1 p-3 rounded-xl border border-bg-border bg-bg-elevated focus-within:border-accent-blue">
                <Lock size={18} className="text-text-muted" />

                <input
                  type="password"
                  name="password"
                  placeholder="Enter your password"
                  className="bg-transparent outline-none w-full text-sm text-text-primary placeholder:text-text-muted autofill:bg-transparent"
                  value={form.password}
                  onChange={handleChange}
                />
              </div>
            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={!form.email || !form.password}
              className={`w-full flex items-center justify-center gap-2 py-3 mt-4 rounded-xl font-display font-semibold text-sm transition-all duration-200 ${
                form.email && form.password
                  ? "bg-accent-blue hover:bg-accent-blue-dim text-white"
                  : "bg-bg-elevated text-text-muted cursor-not-allowed"
              }`}>
              Sign In
              <ArrowRight size={16} />
            </button>
          </form>
        </div>

        {/* Footer */}
        <p className="text-center text-text-muted text-xs font-mono mt-6">
          © 2026 AcadEx
        </p>
      </div>

      <p className="text-center text-text-muted text-xs font-mono mt-6"></p>
    </div>
  );
}
