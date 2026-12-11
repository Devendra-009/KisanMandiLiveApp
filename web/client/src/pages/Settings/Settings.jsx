import { Moon, ShieldCheck, Sun, UserRound, MonitorCog } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import MainLayout from "@/layouts/MainLayout";
import useAuth from "@/hooks/useAuth";
import { useTheme } from "@/context/ThemeContext";

const DENSE_KEY = "kisan-dense-mode";

export default function Settings() {
  const { user } = useAuth();
  const { theme, setTheme } = useTheme();
  const [dense, setDense] = useState(() => localStorage.getItem(DENSE_KEY) === "true");

  useEffect(() => {
    window.dispatchEvent(new Event("kisan-preferences-change"));
  }, [dense]);

  const savePreferences = () => {
    localStorage.setItem(DENSE_KEY, String(dense));
    window.dispatchEvent(new Event("kisan-preferences-change"));
    toast.success("Preferences saved");
  };

  const changeTheme = (value) => {
    setTheme(value);
    toast.success(value === "dark" ? "Dark mode enabled" : "Light mode enabled");
  };

  return (
    <MainLayout>
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <p className="text-sm font-bold text-green-700 dark:text-green-400">Account controls</p>
          <h1 className="section-title mt-1 text-3xl">Settings</h1>
          <p className="mt-2 text-slate-500 dark:text-slate-400">Tune your Kisan Mandi experience.</p>
        </div>

        <section className="card p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-green-50 text-green-700 dark:bg-green-950/50 dark:text-green-300">
              <UserRound size={20} />
            </span>
            <div>
              <h2 className="font-extrabold">Account</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">Your signed-in identity</p>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <Info label="Name" value={user?.fullName} />
            <Info label="Phone" value={user?.phone || "Not added"} />
            <Info label="Email" value={user?.email || "Not added"} />
            <Info label="Role" value={user?.role} />
          </div>
        </section>

        <section className="card p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300">
              <MonitorCog size={20} />
            </span>
            <div>
              <h2 className="font-extrabold">Appearance</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">Choose how Kisan Mandi looks on this device.</p>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <ThemeOption
              active={theme === "light"}
              icon={<Sun size={18} />}
              title="Light"
              description="Bright, clean interface"
              onClick={() => changeTheme("light")}
            />
            <ThemeOption
              active={theme === "dark"}
              icon={<Moon size={18} />}
              title="Dark"
              description="Comfortable low-light interface"
              onClick={() => changeTheme("dark")}
            />
          </div>
        </section>

        <section className="card p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              <MonitorCog size={20} />
            </span>
            <div>
              <h2 className="font-extrabold">Feed preferences</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">Preferences are saved on this device.</p>
            </div>
          </div>

          <label className="mt-5 flex items-center justify-between gap-4 rounded-xl border border-slate-200 p-4 dark:border-slate-700">
            <div>
              <p className="font-bold">Compact feed</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">Reduce spacing between cards and messages.</p>
            </div>
            <input
              type="checkbox"
              checked={dense}
              onChange={(event) => setDense(event.target.checked)}
              className="h-5 w-5 accent-green-600"
            />
          </label>

          <button
            type="button"
            onClick={savePreferences}
            className="mt-5 rounded-xl bg-green-600 px-5 py-3 text-sm font-extrabold text-white transition hover:bg-green-700"
          >
            Save preferences
          </button>
        </section>

        <section className="card border-emerald-100 bg-emerald-50/60 p-5 dark:border-emerald-900/60 dark:bg-emerald-950/30">
          <div className="flex items-start gap-3">
            <ShieldCheck className="text-green-700 dark:text-green-300" size={21} />
            <div>
              <h2 className="font-extrabold text-green-900 dark:text-green-200">Security</h2>
              <p className="mt-1 text-sm leading-6 text-green-800/80 dark:text-green-200/80">
                Authentication uses a secure HTTP-only cookie with a bearer-token fallback for local development.
              </p>
            </div>
          </div>
        </section>
      </div>
    </MainLayout>
  );
}

function Info({ label, value }) {
  return (
    <div className="info-box rounded-xl bg-slate-50 p-4 dark:bg-slate-900/70">
      <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{label}</p>
      <p className="mt-1 text-sm font-bold capitalize text-slate-800 dark:text-slate-100">{value || "—"}</p>
    </div>
  );
}

function ThemeOption({ active, icon, title, description, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition ${
        active
          ? "border-green-400 bg-green-50 ring-2 ring-green-100 dark:border-green-700 dark:bg-green-950/50 dark:ring-green-950"
          : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
      }`}
      aria-pressed={active}
    >
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">{icon}</span>
      <span>
        <span className="block font-black">{title}</span>
        <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">{description}</span>
      </span>
    </button>
  );
}
