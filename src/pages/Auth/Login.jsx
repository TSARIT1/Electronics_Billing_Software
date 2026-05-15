import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import Button from "../../components/ui/Button";
import { authAPI } from "../../services/api";
import useStore from "../../store/useStore";

const inputStyles =
  "w-full rounded-xl border border-card-border bg-white px-3 py-2 text-sm text-text-main outline-none focus:border-primary";

const Login = () => {
  const [loading, setLoading] = useState(false);
  const setProfileFromUser = useStore((state) => state.setProfileFromUser);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const submitHandler = async (values) => {
    if (loading) {
      return;
    }

    setLoading(true);
    try {
      const response = await authAPI.login({
        username: values.identifier,
        password: values.password,
      });
      const data = response.data;
      localStorage.setItem("token", data.token);
      localStorage.setItem("tenantId", data.tenantId);
      localStorage.setItem("user", JSON.stringify(data));
      setProfileFromUser(data);
      toast.success(`Welcome back, ${data.name}`);
      window.location.assign("/");
    } catch (error) {
      const statusCode = error.response?.status;
      const msg =
        statusCode === 401
          ? "Invalid username/email or password. If this is a new account, please register first."
          : error.response?.data?.message || "Login failed. Please try again.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-app-bg px-4">
      <div className="w-full max-w-md rounded-2xl border border-card-border bg-white p-6 shadow-card">
        <div className="mb-6 text-center">
          <h1 className="text-xl font-semibold text-text-main">
            ElectroShop Management System
          </h1>
          <p className="text-sm text-text-muted">
            Sign in to continue to your dashboard
          </p>
          <p className="mt-2 text-xs font-medium text-primary">
            Demo login: admin / admin123
          </p>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit(submitHandler)}>
          <div>
            <label className="text-xs font-semibold text-text-muted">
              Username or Email
            </label>
            <input
              type="text"
              className={inputStyles}
              placeholder="Enter username or email"
              {...register("identifier", { required: true })}
            />
            {errors.identifier && (
              <p className="mt-1 text-xs text-red-500">
                Username or email is required.
              </p>
            )}
            <p className="mt-1 text-[11px] text-text-muted">
              You can sign in with either your company username or email.
            </p>
          </div>
          <div>
            <label className="text-xs font-semibold text-text-muted">
              Password
            </label>
            <input
              type="password"
              className={inputStyles}
              placeholder="Enter password"
              {...register("password", { required: true })}
            />
            {errors.password && (
              <p className="mt-1 text-xs text-red-500">
                Password is required.
              </p>
            )}
          </div>

          <Button className="w-full" type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Login"}
          </Button>
        </form>

        <p className="mt-6 text-center text-xs text-text-muted">
          Don't have an account?{" "}
          <Link to="/register" className="font-semibold text-primary">
            Create your company account
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;