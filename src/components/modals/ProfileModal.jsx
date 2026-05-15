import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import Button from "../ui/Button";

const inputStyles =
  "w-full rounded-xl border border-card-border bg-white px-3 py-2 text-sm text-text-main outline-none focus:border-primary";

const ProfileModal = ({ isOpen, onClose, profile, onSave }) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: profile,
  });

  useEffect(() => {
    reset(profile);
  }, [profile, reset]);

  const submitHandler = (values) => {
    onSave(values);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex min-h-screen items-center justify-center overflow-y-auto bg-black/55 px-4 py-6 backdrop-blur"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="mx-auto w-full max-w-2xl rounded-2xl bg-white p-7 shadow-2xl"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
          >
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-text-main">
                Edit Profile
              </h3>
              <p className="text-sm text-text-muted">
                Update your personal details and save changes.
              </p>
            </div>

            <div className="mb-6 rounded-2xl border border-card-border bg-slate-50 p-4">
              <div className="mb-3 flex items-center justify-between gap-3">
                <div>
                  <h4 className="text-sm font-semibold text-text-main">
                    Registration Details
                  </h4>
                  <p className="text-xs text-text-muted">
                    Values collected at sign up and shown across the user panel.
                  </p>
                </div>
                <div className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-text-muted">
                  {profile.tenantId || "No tenant ID"}
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3 text-sm md:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">
                    Company
                  </p>
                  <p className="mt-1 font-medium text-text-main">
                    {profile.companyName || profile.name || "-"}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">
                    Username
                  </p>
                  <p className="mt-1 font-medium text-text-main">
                    {profile.username || "-"}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">
                    Email
                  </p>
                  <p className="mt-1 font-medium text-text-main">
                    {profile.companyEmail || profile.email || "-"}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">
                    Phone
                  </p>
                  <p className="mt-1 font-medium text-text-main">
                    {profile.companyPhone || profile.phone || "-"}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">
                    GSTIN
                  </p>
                  <p className="mt-1 font-medium text-text-main">
                    {profile.gstin || "-"}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">
                    Address
                  </p>
                  <p className="mt-1 font-medium text-text-main">
                    {profile.companyAddress || "-"}
                  </p>
                </div>
              </div>
            </div>

            <form
              className="grid max-h-[70vh] grid-cols-1 gap-4 overflow-y-auto pr-1 md:grid-cols-2"
              onSubmit={handleSubmit(submitHandler)}
            >
              <div>
                <label className="text-xs font-semibold text-text-muted">
                  Full Name
                </label>
                <input
                  className={inputStyles}
                  {...register("name", { required: true })}
                />
                {errors.name && (
                  <p className="mt-1 text-xs text-red-500">
                    Name is required.
                  </p>
                )}
              </div>
              <div>
                <label className="text-xs font-semibold text-text-muted">
                  Role/Title
                </label>
                <input
                  className={inputStyles}
                  {...register("role", { required: true })}
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-text-muted">
                  Email
                </label>
                <input
                  className={inputStyles}
                  type="email"
                  {...register("email", { required: true })}
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-text-muted">
                  Phone
                </label>
                <input
                  className={inputStyles}
                  {...register("phone", { required: true })}
                />
              </div>
              <div className="md:col-span-2">
                <label className="text-xs font-semibold text-text-muted">
                  Avatar URL
                </label>
                <input
                  className={inputStyles}
                  placeholder="https://example.com/avatar.jpg"
                  {...register("avatarUrl")}
                />
              </div>

              <div className="col-span-1 mt-2 flex justify-end gap-3 md:col-span-2">
                <Button variant="ghost" onClick={onClose}>
                  Cancel
                </Button>
                <Button variant="primary" type="submit">
                  Save Profile
                </Button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ProfileModal;
