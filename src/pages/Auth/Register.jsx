import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import Button from "../../components/ui/Button";
import { authAPI } from "../../services/api";
import useStore from "../../store/useStore";

const inputStyles =
  "w-full rounded-xl border border-card-border bg-white px-3 py-2 text-sm text-text-main outline-none focus:border-primary";

const Register = () => {
  const [loading, setLoading] = useState(false);
  const setProfileFromUser = useStore((state) => state.setProfileFromUser);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const submitHandler = async (values) => {
    setLoading(true);
    try {
      const response = await authAPI.register({
        companyName: values.companyName,
        username: values.username,
        password: values.password,
        name: values.name,
        email: values.email,
        phone: values.phone,
        gstin: values.gstin,
      });
      const data = response.data;
      localStorage.setItem("token", data.token);
      localStorage.setItem("tenantId", data.tenantId);
      localStorage.setItem("user", JSON.stringify(data));
      setProfileFromUser(data);
      toast.success(`Welcome, ${data.name}! Your company is registered.`);
      window.location.assign("/");
    } catch (error) {
      const msg = error.response?.data?.message || "Registration failed.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-app-bg px-4 py-6">
      <div className="w-full max-w-md rounded-2xl border border-card-border bg-white p-6 shadow-card">
        <div className="mb-6 text-center">
          <h1 className="text-xl font-semibold text-text-main">
            Register Your Company
          </h1>
          <p className="text-sm text-text-muted">
            Create your tenant account to get started
          </p>
        </div>

        <form className="space-y-3" onSubmit={handleSubmit(submitHandler)}>
          <div>
            <label className="text-xs font-semibold text-text-muted">Company Name *</label>
            <input type="text" className={inputStyles} placeholder="Your business name"
              {...register("companyName", { required: true })} />
            {errors.companyName && <p className="mt-1 text-xs text-red-500">Required</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
                <label className="text-xs font-semibold text-text-muted">Username *</label>
                <input type="text" className={inputStyles} placeholder="Login username (used for login; email also works)"
                  {...register("username", { required: true })} />
                {errors.username && <p className="mt-1 text-xs text-red-500">Required</p>}
                <p className="mt-1 text-[11px] text-text-muted">This will be your login username — users may also sign in with the company email.</p>
            </div>
            <div>
              <label className="text-xs font-semibold text-text-muted">Full Name</label>
              <input type="text" className={inputStyles} placeholder="Your name"
                {...register("name")} />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-text-muted">Password *</label>
            <input type="password" className={inputStyles} placeholder="Strong password"
              {...register("password", { required: true, minLength: 6 })} />
            {errors.password && <p className="mt-1 text-xs text-red-500">Min 6 characters</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-text-muted">Email</label>
              <input type="email" className={inputStyles} placeholder="company@email.com"
                {...register("email")} />
            </div>
            <div>
              <label className="text-xs font-semibold text-text-muted">Phone</label>
              <input type="text" className={inputStyles} placeholder="+91 9XXXXXXXXX"
                {...register("phone")} />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-text-muted">GSTIN</label>
            <input type="text" className={inputStyles} placeholder="GST identification number"
              {...register("gstin")} />
          </div>

          <Button className="w-full" type="submit" disabled={loading}>
            {loading ? "Registering..." : "Register Company"}
          </Button>
        </form>

        <p className="mt-4 text-center text-xs text-text-muted">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-primary">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;